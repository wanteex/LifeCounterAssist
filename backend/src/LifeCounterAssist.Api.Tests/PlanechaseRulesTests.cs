using LifeCounterAssist.Api.Domain;

namespace LifeCounterAssist.Api.Tests;

public class PlanechaseRulesTests
{
    private static readonly DateTimeOffset Now = new(2026, 1, 1, 20, 0, 0, TimeSpan.Zero);

    /// <summary>Random source returning fixed die results, then fixed values for anything else.</summary>
    private sealed class FixedRandom(params int[] values) : Random
    {
        private int _i;

        public override int Next(int maxValue) => _i < values.Length ? values[_i++] : 0;

        public override int Next(int minValue, int maxValue) => minValue;
    }

    private static GameSettings Settings(bool planechase) => new(40, GameMode.Normal, null, null, planechase);

    private static GameState Lobby(bool planechase = true)
    {
        var s = GameRules.Create("g", "p1", "Alice", 40, Now);
        GameRules.Join(s, "p2", "Bob", Now);
        GameRules.Join(s, "p3", "Chloé", Now);
        GameRules.UpdateSettings(s, "p1", Settings(planechase), Now);
        return s;
    }

    private static GameState Started(bool planechase = true)
    {
        var s = Lobby(planechase);
        GameRules.Start(s, "p1", Now, new Random(42));
        return s;
    }

    [Fact]
    public void UpdateSettings_StoresPlanechase()
    {
        Assert.True(Lobby().PlanechaseEnabled);
        Assert.False(Lobby(planechase: false).PlanechaseEnabled);
    }

    [Fact]
    public void Start_WithPlanechase_RevealsFirstPlane()
    {
        var p = Started().Planar!;
        Assert.Contains(p.CurrentCardId, PlanarCards.Ids);
        Assert.Equal(PlanarCards.Ids.Count - 1, p.Library.Count);
        Assert.DoesNotContain(p.CurrentCardId, p.Library);
        Assert.Equal(0, p.RollsThisTurn);
        Assert.Null(p.LastRoll);
    }

    [Fact]
    public void Start_WithoutPlanechase_HasNoPlanar()
    {
        Assert.Null(Started(planechase: false).Planar);

        var s = Lobby();
        GameRules.UpdateSettings(s, "p1", Settings(false), Now);
        GameRules.Start(s, "p1", Now);
        Assert.Null(s.Planar);
    }

    [Theory]
    [InlineData(0, PlanarDieFace.Chaos)]
    [InlineData(1, PlanarDieFace.Planeswalk)]
    [InlineData(2, PlanarDieFace.Blank)]
    [InlineData(3, PlanarDieFace.Blank)]
    [InlineData(4, PlanarDieFace.Blank)]
    [InlineData(5, PlanarDieFace.Blank)]
    public void FaceOf_MapsSixFaces(int roll, PlanarDieFace face) => Assert.Equal(face, GameRules.FaceOf(roll, PlanarDieSettings.Default));

    [Theory]
    [InlineData(0, PlanarDieFace.Chaos)]
    [InlineData(1, PlanarDieFace.Chaos)]
    [InlineData(2, PlanarDieFace.Planeswalk)]
    [InlineData(3, PlanarDieFace.Planeswalk)]
    [InlineData(4, PlanarDieFace.Planeswalk)]
    [InlineData(5, PlanarDieFace.Blank)]
    public void FaceOf_FollowsConfiguredFaces(int roll, PlanarDieFace face) =>
        Assert.Equal(face, GameRules.FaceOf(roll, new PlanarDieSettings(2, 3)));

    [Fact]
    public void FaceOf_NoChaosFace()
    {
        var die = new PlanarDieSettings(0, 1);
        Assert.Equal(PlanarDieFace.Planeswalk, GameRules.FaceOf(0, die));
        Assert.Equal(PlanarDieFace.Blank, GameRules.FaceOf(1, die));
    }

    [Fact]
    public void UpdateSettings_StoresDieFaces()
    {
        var s = Lobby();
        GameRules.UpdateSettings(s, "p1", new GameSettings(40, GameMode.Normal, null, null, true, new PlanarDieSettings(2, 1)), Now);
        Assert.Equal(new PlanarDieSettings(2, 1), s.PlanarDie);
    }

    [Fact]
    public void UpdateSettings_DefaultDieWhenOmitted()
    {
        Assert.Equal(PlanarDieSettings.Default, Lobby().PlanarDie);
    }

    [Theory]
    [InlineData(-1, 1)]
    [InlineData(1, -1)]
    [InlineData(4, 3)]
    [InlineData(7, 0)]
    public void UpdateSettings_RejectsInvalidDie(int chaos, int planeswalk)
    {
        var s = Lobby();
        var ex = Assert.Throws<DomainException>(() =>
            GameRules.UpdateSettings(s, "p1", new GameSettings(40, GameMode.Normal, null, null, true, new PlanarDieSettings(chaos, planeswalk)), Now));
        Assert.Equal("invalid_planar_die", ex.Code);
    }

    [Fact]
    public void Roll_UsesConfiguredFaces()
    {
        var s = Lobby();
        GameRules.UpdateSettings(s, "p1", new GameSettings(40, GameMode.Normal, null, null, true, new PlanarDieSettings(0, 6)), Now);
        GameRules.Start(s, "p1", Now, new Random(42));
        var next = s.Planar!.Library[0];
        GameRules.RollPlanarDie(s, "p1", Now, new FixedRandom(0));
        Assert.Equal(PlanarDieFace.Planeswalk, s.Planar.LastRoll!.Face);
        Assert.Equal(next, s.Planar.CurrentCardId);
    }

    [Fact]
    public void Roll_IncrementsCountAndNumber()
    {
        var s = Started();
        var plane = s.Planar!.CurrentCardId;
        GameRules.RollPlanarDie(s, "p1", Now, new FixedRandom(3));
        GameRules.RollPlanarDie(s, "p1", Now.AddSeconds(1), new FixedRandom(0));

        var p = s.Planar;
        Assert.Equal(2, p.RollsThisTurn);
        Assert.Equal(new PlanarRoll(2, PlanarDieFace.Chaos, "p1", Now.AddSeconds(1)), p.LastRoll);
        Assert.Equal(plane, p.CurrentCardId);
    }

    [Fact]
    public void Roll_Planeswalk_MovesToNextPlane()
    {
        var s = Started();
        var next = s.Planar!.Library[0];
        GameRules.RollPlanarDie(s, "p1", Now, new FixedRandom(1));

        Assert.Equal(next, s.Planar.CurrentCardId);
        Assert.Equal(PlanarDieFace.Planeswalk, s.Planar.LastRoll!.Face);
    }

    [Fact]
    public void Roll_ByNonActivePlayer_Throws_HostAllowed()
    {
        var s = Started();
        GameRules.EndTurn(s, "p1", Now);
        Assert.Equal("p2", s.Turn!.ActivePlayerId);

        Assert.Throws<ForbiddenException>(() => GameRules.RollPlanarDie(s, "p3", Now, new FixedRandom(2)));
        GameRules.RollPlanarDie(s, "p1", Now, new FixedRandom(2));
        GameRules.RollPlanarDie(s, "p2", Now, new FixedRandom(2));
        Assert.Equal(2, s.Planar!.RollsThisTurn);
    }

    [Fact]
    public void Roll_WithoutPlanechase_Throws()
    {
        var ex = Assert.Throws<DomainException>(() => GameRules.RollPlanarDie(Started(planechase: false), "p1", Now, new FixedRandom(2)));
        Assert.Equal("planechase_only", ex.Code);
    }

    [Fact]
    public void EndTurn_ResetsRollsThisTurn()
    {
        var s = Started();
        GameRules.RollPlanarDie(s, "p1", Now, new FixedRandom(2));
        GameRules.EndTurn(s, "p1", Now);
        Assert.Equal(0, s.Planar!.RollsThisTurn);
        Assert.Equal(1, s.Planar.LastRoll!.Number);
    }

    [Fact]
    public void Planeswalk_MovesToNextPlane()
    {
        var s = Started();
        var next = s.Planar!.Library[0];
        GameRules.Planeswalk(s, "p1", Now, new Random(1));
        Assert.Equal(next, s.Planar.CurrentCardId);
        Assert.Throws<ForbiddenException>(() => GameRules.Planeswalk(s, "p2", Now, new Random(1)));
    }

    [Fact]
    public void Planeswalk_WhenLibraryEmpty_Reshuffles()
    {
        var s = Started();
        var current = s.Planar!.CurrentCardId;
        s.Planar.Library.Clear();

        GameRules.Planeswalk(s, "p1", Now, new Random(7));

        Assert.NotEqual(current, s.Planar.CurrentCardId);
        Assert.Equal(PlanarCards.Ids.Count - 2, s.Planar.Library.Count);
        Assert.DoesNotContain(s.Planar.CurrentCardId, s.Planar.Library);
    }

    [Fact]
    public void Redact_ClearsLibrary()
    {
        var s = Started();
        var current = s.Planar!.CurrentCardId;
        GameRules.Redact(s);
        Assert.Empty(s.Planar.Library);
        Assert.Equal(current, s.Planar.CurrentCardId);
    }
}

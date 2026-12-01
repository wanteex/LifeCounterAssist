using LifeCounterAssist.Api.Domain;

namespace LifeCounterAssist.Api.Tests;

public class TreacheryRulesTests
{
    private static readonly DateTimeOffset Now = new(2026, 1, 1, 20, 0, 0, TimeSpan.Zero);

    private static readonly (string Id, string Name)[] Seats =
        [("p1", "Alice"), ("p2", "Bob"), ("p3", "Chloé"), ("p4", "Dan"), ("p5", "Eve"), ("p6", "Fay"), ("p7", "Gus"), ("p8", "Hal")];

    private static GameState Lobby(int players, bool withPowers = true)
    {
        var s = GameRules.Create("g", Seats[0].Id, Seats[0].Name, 40, Now, treachery: new TreacherySettings(withPowers));
        for (var i = 1; i < players; i++) GameRules.Join(s, Seats[i].Id, Seats[i].Name, Now);
        return s;
    }

    internal static GameState Started(int players, bool withPowers = true, int seed = 1)
    {
        var s = Lobby(players, withPowers);
        GameRules.Start(s, "p1", Now, new Random(seed));
        return s;
    }

    [Theory]
    [InlineData(4, 1, 0, 2, 1)]
    [InlineData(5, 1, 1, 2, 1)]
    [InlineData(6, 1, 1, 3, 1)]
    [InlineData(7, 1, 2, 3, 1)]
    [InlineData(8, 1, 2, 3, 2)]
    public void Distribution_MatchesOfficialTable(int players, int leader, int guardian, int assassin, int traitor)
    {
        Assert.Equal((leader, guardian, assassin, traitor), GameRules.TreacheryDistribution(players));
    }

    [Fact]
    public void Catalog_HasOfficialCounts()
    {
        Assert.Equal(13, TreacheryCatalog.CardIds(TreacheryRole.Leader).Count);
        Assert.Equal(18, TreacheryCatalog.CardIds(TreacheryRole.Guardian).Count);
        Assert.Equal(18, TreacheryCatalog.CardIds(TreacheryRole.Assassin).Count);
        Assert.Equal(13, TreacheryCatalog.CardIds(TreacheryRole.Traitor).Count);
        var all = Enum.GetValues<TreacheryRole>().SelectMany(TreacheryCatalog.CardIds).ToList();
        Assert.Equal(62, all.Distinct().Count());
        Assert.Equal(Enumerable.Range(1, 62), all.Order());
    }

    [Fact]
    public void Start_Treachery_UnderFourPlayers_Throws()
    {
        var s = Lobby(3);
        var ex = Assert.Throws<DomainException>(() => GameRules.Start(s, "p1", Now, new Random(1)));
        Assert.Equal("treachery_needs_players", ex.Code);
    }

    [Fact]
    public void Start_Treachery_DealsDistribution()
    {
        var s = Started(6);
        Assert.Equal(6, s.Identities.Count);
        Assert.Equal(s.Players.Select(p => p.PlayerId).Order(), s.Identities.Select(i => i.PlayerId).Order());
        Assert.Equal(1, s.Identities.Count(i => i.Role == TreacheryRole.Leader));
        Assert.Equal(1, s.Identities.Count(i => i.Role == TreacheryRole.Guardian));
        Assert.Equal(3, s.Identities.Count(i => i.Role == TreacheryRole.Assassin));
        Assert.Equal(1, s.Identities.Count(i => i.Role == TreacheryRole.Traitor));
        Assert.All(s.Identities, i => Assert.Equal(i.Role == TreacheryRole.Leader, i.Revealed));
    }

    [Fact]
    public void Start_WithPowers_DealsDistinctCardsOfTheRole()
    {
        var s = Started(8);
        Assert.All(s.Identities, i => Assert.Contains(i.CardId!.Value, TreacheryCatalog.CardIds(i.Role)));
        Assert.Equal(8, s.Identities.Select(i => i.CardId).Distinct().Count());
    }

    [Fact]
    public void Start_WithoutPowers_NoCards()
    {
        var s = Started(5, withPowers: false);
        Assert.All(s.Identities, i => Assert.Null(i.CardId));
    }

    [Fact]
    public void Start_Treachery_LeaderStarts()
    {
        for (var seed = 0; seed < 10; seed++)
        {
            var s = Started(5, seed: seed);
            var leader = s.Identities.Single(i => i.Role == TreacheryRole.Leader).PlayerId;
            Assert.Equal(leader, s.FirstPlayerId);
            Assert.Equal(leader, s.Turn!.ActivePlayerId);
        }
    }

    [Fact]
    public void Start_NotTreachery_NoIdentities()
    {
        var s = GameRules.Create("g", "p1", "Alice", 40, Now);
        GameRules.Join(s, "p2", "Bob", Now);
        GameRules.Start(s, "p1", Now, new Random(1));
        Assert.Empty(s.Identities);
    }
}

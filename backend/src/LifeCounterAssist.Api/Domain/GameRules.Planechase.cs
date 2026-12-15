namespace LifeCounterAssist.Api.Domain;

public static partial class GameRules
{
    /// <summary>Maps a die result 0 to 5 to its face: Chaos faces first, then Planeswalk faces, then blanks.</summary>
    /// <param name="roll">Result between 0 and 5.</param>
    /// <param name="die">Faces of the die.</param>
    /// <returns>The face.</returns>
    public static PlanarDieFace FaceOf(int roll, PlanarDieSettings die) =>
        roll < die.ChaosFaces ? PlanarDieFace.Chaos
        : roll < die.ChaosFaces + die.PlaneswalkFaces ? PlanarDieFace.Planeswalk
        : PlanarDieFace.Blank;

    /// <summary>Rolls the planar die; a Planeswalk face moves the table to the next plane.</summary>
    /// <param name="state">Game state.</param>
    /// <param name="actor">Must be the active player or the host.</param>
    /// <param name="now">Current time.</param>
    /// <param name="random">Random source for the die and any reshuffle.</param>
    /// <exception cref="ForbiddenException">Thrown when the actor is neither the active player nor the host.</exception>
    /// <exception cref="DomainException">Thrown outside a Planechase game in progress.</exception>
    public static void RollPlanarDie(GameState state, string actor, DateTimeOffset now, Random random)
    {
        var planar = EnsurePlanarActor(state, actor);
        var face = FaceOf(random.Next(PlanarDieSettings.Faces), state.PlanarDie);
        planar.RollsThisTurn++;
        planar.LastRoll = new PlanarRoll((planar.LastRoll?.Number ?? 0) + 1, face, actor, now);
        if (face == PlanarDieFace.Planeswalk) DrawPlane(planar, random);
        AddLog(state, new GameLogEntry(now, actor, "planar_roll"), now);
    }

    /// <summary>Moves the table to the next plane (phenomena, card effects).</summary>
    /// <param name="state">Game state.</param>
    /// <param name="actor">Must be the active player or the host.</param>
    /// <param name="now">Current time.</param>
    /// <param name="random">Random source for a reshuffle.</param>
    /// <exception cref="ForbiddenException">Thrown when the actor is neither the active player nor the host.</exception>
    /// <exception cref="DomainException">Thrown outside a Planechase game in progress.</exception>
    public static void Planeswalk(GameState state, string actor, DateTimeOffset now, Random random)
    {
        var planar = EnsurePlanarActor(state, actor);
        DrawPlane(planar, random);
        AddLog(state, new GameLogEntry(now, actor, "planeswalk"), now);
    }

    private static PlanarState EnsurePlanarActor(GameState state, string actor)
    {
        if (state.Planar is not { } planar) throw new DomainException("planechase_only");
        EnsureTurnActor(state, actor);
        return planar;
    }

    private static void DealPlanes(GameState state, Random random)
    {
        var library = Shuffled(PlanarCards.Ids, random);
        state.Planar = new PlanarState { CurrentCardId = library[0], Library = library[1..] };
    }

    // An empty library is rebuilt from every card but the one in play.
    private static void DrawPlane(PlanarState planar, Random random)
    {
        if (planar.Library.Count == 0)
            planar.Library = Shuffled(PlanarCards.Ids.Where(id => id != planar.CurrentCardId), random);
        planar.CurrentCardId = planar.Library[0];
        planar.Library.RemoveAt(0);
    }

    private static List<string> Shuffled(IEnumerable<string> ids, Random random)
    {
        var array = ids.ToArray();
        random.Shuffle(array);
        return [.. array];
    }
}

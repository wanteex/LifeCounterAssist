namespace LifeCounterAssist.Api.Domain;

/// <summary>Treachery options chosen in the lobby.</summary>
/// <param name="WithPowers">Whether each player gets an identity card with a power, rather than a bare role.</param>
public sealed record TreacherySettings(bool WithPowers);

/// <summary>Game settings the host can change in the lobby.</summary>
/// <param name="StartingLife">Starting life total.</param>
/// <param name="Mode">How the game is played.</param>
/// <param name="Blitz">Blitz options; defaults apply when <see langword="null"/>, ignored in normal mode.</param>
/// <param name="Treachery">Treachery options, or <see langword="null"/> without hidden roles.</param>
/// <param name="Planechase">Whether the table plays with a shared planar deck.</param>
/// <param name="PlanarDie">Faces of the planar die; the official die when <see langword="null"/>.</param>
public sealed record GameSettings(
    int StartingLife, GameMode Mode, BlitzSettings? Blitz, TreacherySettings? Treachery, bool Planechase = false, PlanarDieSettings? PlanarDie = null);

/// <summary>Hidden role of a Treachery player.</summary>
public enum TreacheryRole
{
    /// <summary>Known to all; wins with the Guardians once every Assassin and Traitor is out.</summary>
    Leader,

    /// <summary>Wins with the Leader.</summary>
    Guardian,

    /// <summary>Wins when the Leader is out while an Assassin is still in the game.</summary>
    Assassin,

    /// <summary>Alone; wins by being the last player standing.</summary>
    Traitor,
}

/// <summary>A winning side of a Treachery game.</summary>
public enum TreacheryTeam
{
    /// <summary>The Leader and the Guardians.</summary>
    Leader,

    /// <summary>The Assassins.</summary>
    Assassins,

    /// <summary>A single Traitor.</summary>
    Traitor,
}

/// <summary>A player's Treachery identity. Hidden from everyone else until <see cref="Revealed"/>.</summary>
public sealed class IdentityState
{
    /// <summary>Gets or sets the player holding the identity.</summary>
    public required string PlayerId { get; set; }

    /// <summary>Gets or sets the role.</summary>
    public TreacheryRole Role { get; set; }

    /// <summary>Gets or sets the identity card (mtgtreachery.net oracle id), or <see langword="null"/> without powers.</summary>
    public int? CardId { get; set; }

    /// <summary>Gets or sets a value indicating whether every player may see this identity.</summary>
    public bool Revealed { get; set; }
}

/// <summary>Identity cards of the official Treachery set (TRD), by role.</summary>
public static class TreacheryCatalog
{
    private static readonly Dictionary<TreacheryRole, int[]> Ids = new()
    {
        [TreacheryRole.Guardian] = [.. Enumerable.Range(1, 18)],
        [TreacheryRole.Traitor] = [.. Enumerable.Range(19, 13)],
        [TreacheryRole.Assassin] = [.. Enumerable.Range(32, 18)],
        [TreacheryRole.Leader] = [.. Enumerable.Range(50, 13)],
    };

    /// <summary>Gets the card identifiers of a role.</summary>
    /// <param name="role">The role.</param>
    /// <returns>Card identifiers.</returns>
    public static IReadOnlyList<int> CardIds(TreacheryRole role) => Ids[role];
}

/// <summary>How a Treachery game ends.</summary>
/// <param name="Team">Winning side, or <see langword="null"/> when nobody wins.</param>
/// <param name="Winners">Every player of the winning side, eliminated ones included.</param>
public sealed record TreacheryOutcome(TreacheryTeam? Team, IReadOnlyList<string> Winners)
{
    /// <summary>Compares by team and winner set.</summary>
    /// <param name="other">Other outcome.</param>
    /// <returns><see langword="true"/> when both describe the same result.</returns>
    public bool SameAs(TreacheryOutcome? other) =>
        other is not null && Team == other.Team && Winners.Order().SequenceEqual(other.Winners.Order());
}

/// <summary>A pending request to take back a hidden seat, shown to the host for approval.</summary>
/// <param name="PlayerId">Seat being reclaimed.</param>
/// <param name="ExpiresAt">When the request lapses without an answer.</param>
public sealed record ReclaimRequest(string PlayerId, DateTimeOffset ExpiresAt);

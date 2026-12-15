namespace LifeCounterAssist.Api.Domain;

/// <summary>Face of the planar die.</summary>
public enum PlanarDieFace
{
    /// <summary>Nothing happens (four faces).</summary>
    Blank,

    /// <summary>The current plane's chaos ability triggers.</summary>
    Chaos,

    /// <summary>The table moves to the next plane.</summary>
    Planeswalk,
}

/// <summary>A roll of the planar die.</summary>
/// <param name="Number">Rank of the roll in the game, from 1, so screens animate each roll once.</param>
/// <param name="Face">The face rolled.</param>
/// <param name="PlayerId">Player who rolled.</param>
/// <param name="At">When the die was rolled.</param>
public sealed record PlanarRoll(int Number, PlanarDieFace Face, string PlayerId, DateTimeOffset At);

/// <summary>Shared planar deck of a Planechase game.</summary>
public sealed class PlanarState
{
    /// <summary>Gets or sets the cards still to come, top first. Never leaves the server.</summary>
    public List<string> Library { get; set; } = [];

    /// <summary>Gets or sets the face-up plane or phenomenon.</summary>
    public required string CurrentCardId { get; set; }

    /// <summary>Gets or sets the rolls made this turn; the next roll costs that much mana.</summary>
    public int RollsThisTurn { get; set; }

    /// <summary>Gets or sets the latest roll, if any.</summary>
    public PlanarRoll? LastRoll { get; set; }
}

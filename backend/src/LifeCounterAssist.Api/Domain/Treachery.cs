namespace LifeCounterAssist.Api.Domain;

/// <summary>Treachery options chosen in the lobby.</summary>
/// <param name="WithPowers">Whether each player gets an identity card with a power, rather than a bare role.</param>
public sealed record TreacherySettings(bool WithPowers);

/// <summary>Game settings the host can change in the lobby.</summary>
/// <param name="StartingLife">Starting life total.</param>
/// <param name="Mode">How the game is played.</param>
/// <param name="Blitz">Blitz options; defaults apply when <see langword="null"/>, ignored in normal mode.</param>
/// <param name="Treachery">Treachery options, or <see langword="null"/> without hidden roles.</param>
public sealed record GameSettings(int StartingLife, GameMode Mode, BlitzSettings? Blitz, TreacherySettings? Treachery);

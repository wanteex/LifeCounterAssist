namespace LifeCounterAssist.Api.Domain;

public static partial class GameRules
{
    /// <summary>Minimum players for a Treachery game.</summary>
    public const int TreacheryMinPlayers = 4;

    /// <summary>Gets the official role distribution for a number of players.</summary>
    /// <param name="players">Seated players, 4 to 8.</param>
    /// <returns>How many of each role.</returns>
    public static (int Leader, int Guardian, int Assassin, int Traitor) TreacheryDistribution(int players) => players switch
    {
        <= 4 => (1, 0, 2, 1),
        5 => (1, 1, 2, 1),
        6 => (1, 1, 3, 1),
        7 => (1, 2, 3, 1),
        _ => (1, 2, 3, 2),
    };

    // Deals a shuffled role (and card, with powers) to every player; the Leader is revealed and plays first.
    private static void DealIdentities(GameState state, Random random)
    {
        if (state.Players.Count < TreacheryMinPlayers) throw new DomainException("treachery_needs_players");
        var (leader, guardian, assassin, traitor) = TreacheryDistribution(state.Players.Count);
        var roles = Enumerable.Repeat(TreacheryRole.Leader, leader)
            .Concat(Enumerable.Repeat(TreacheryRole.Guardian, guardian))
            .Concat(Enumerable.Repeat(TreacheryRole.Assassin, assassin))
            .Concat(Enumerable.Repeat(TreacheryRole.Traitor, traitor))
            .ToArray();
        random.Shuffle(roles);

        var decks = Enum.GetValues<TreacheryRole>().ToDictionary(r => r, r =>
        {
            var ids = TreacheryCatalog.CardIds(r).ToArray();
            random.Shuffle(ids);
            return new Queue<int>(ids);
        });

        state.Identities = state.Players.Select((p, i) => new IdentityState
        {
            PlayerId = p.PlayerId,
            Role = roles[i],
            CardId = state.Treachery!.WithPowers ? decks[roles[i]].Dequeue() : null,
            Revealed = roles[i] == TreacheryRole.Leader,
        }).ToList();
        state.FirstPlayerId = state.Identities.Single(i => i.Role == TreacheryRole.Leader).PlayerId;
    }
}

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

    /// <summary>Removes the identities nobody else may see; applied to every state sent to clients.</summary>
    /// <param name="copy">A copy of the state, never the stored one.</param>
    public static void Redact(GameState copy)
    {
        copy.Identities.RemoveAll(i => !i.Revealed);
        // The order of the planes to come stays secret.
        copy.Planar?.Library.Clear();
        // A pending result names its whole side, hidden members included: only the side may leave the server.
        if (copy.PendingOutcome is { } pending) copy.PendingOutcome = pending with { Winners = [] };
        if (copy.SuppressedOutcome is { } suppressed) copy.SuppressedOutcome = suppressed with { Winners = [] };
    }

    /// <summary>Turns the actor's identity card face up (Treachery with powers).</summary>
    /// <param name="state">Game state.</param>
    /// <param name="actor">Player revealing their own identity.</param>
    /// <param name="now">Current time.</param>
    /// <exception cref="DomainException">Thrown outside a Treachery game with powers in progress.</exception>
    public static void RevealIdentity(GameState state, string actor, DateTimeOffset now)
    {
        if (state.Treachery is null) throw new DomainException("treachery_only");
        if (!state.Treachery.WithPowers) throw new DomainException("powers_only");
        EnsureInProgress(state);
        var identity = state.Identities.FirstOrDefault(i => i.PlayerId == actor) ?? throw new DomainException("player_not_found");
        if (identity.Revealed) return;
        identity.Revealed = true;
        AddLog(state, new GameLogEntry(now, actor, "identity_revealed"), now);
    }

    // An eliminated player's identity is turned face up and stays so, even if a correction revives them.
    private static void RevealEliminated(GameState state)
    {
        foreach (var identity in state.Identities)
            if (!identity.Revealed && state.FindPlayer(identity.PlayerId) is { IsEliminated: true })
                identity.Revealed = true;
    }

    private static void RevealAll(GameState state)
    {
        foreach (var identity in state.Identities) identity.Revealed = true;
    }

    /// <summary>Works out whether a Treachery game is decided.</summary>
    /// <param name="state">Game state.</param>
    /// <returns>The outcome, or <see langword="null"/> while the game goes on.</returns>
    public static TreacheryOutcome? EvaluateTreachery(GameState state)
    {
        List<string> Of(TreacheryRole role) => state.Identities.Where(i => i.Role == role).Select(i => i.PlayerId).ToList();
        bool Alive(string id) => state.FindPlayer(id) is { IsEliminated: false };

        var alive = state.Identities.Where(i => Alive(i.PlayerId)).ToList();
        var nobody = new TreacheryOutcome(null, []);
        if (alive.Count == 0) return nobody;

        var leaderAlive = alive.Any(i => i.Role == TreacheryRole.Leader);
        var assassinsAlive = alive.Any(i => i.Role == TreacheryRole.Assassin);
        var traitorsAlive = alive.Any(i => i.Role == TreacheryRole.Traitor);

        if (leaderAlive && !assassinsAlive && !traitorsAlive)
            return new TreacheryOutcome(TreacheryTeam.Leader, [.. Of(TreacheryRole.Leader), .. Of(TreacheryRole.Guardian)]);
        if (!leaderAlive && assassinsAlive) return new TreacheryOutcome(TreacheryTeam.Assassins, Of(TreacheryRole.Assassin));
        if (alive.Count == 1 && alive[0].Role == TreacheryRole.Traitor)
            return new TreacheryOutcome(TreacheryTeam.Traitor, [alive[0].PlayerId]);
        if (!leaderAlive && !traitorsAlive) return nobody;
        return null;
    }

    private static void RefreshPendingOutcome(GameState state, DateTimeOffset now)
    {
        var outcome = EvaluateTreachery(state);
        if (outcome is not null)
        {
            if (outcome.SameAs(state.SuppressedOutcome) || outcome.SameAs(state.PendingOutcome)) return;
            state.PendingOutcome = outcome;
            state.PendingFinishAt = now + FinishCountdown;
        }
        else
        {
            ClearPending(state);
            state.SuppressedOutcome = null;
        }
    }

    /// <summary>Gets a value indicating whether taking back this seat needs the host's approval.</summary>
    /// <param name="state">Game state.</param>
    /// <param name="playerId">Seat being reclaimed.</param>
    /// <returns><see langword="true"/> for a non-host seat of a Treachery game in progress.</returns>
    public static bool ReclaimNeedsHost(GameState state, string playerId) =>
        state.Status == GameStatus.InProgress && state.Treachery is not null && playerId != state.HostPlayerId;

    /// <summary>Shows or clears the reclaim request the host must answer.</summary>
    /// <param name="state">Game state.</param>
    /// <param name="actor">Player at the origin of the change.</param>
    /// <param name="request">New request, or <see langword="null"/> to clear it.</param>
    /// <param name="now">Current time.</param>
    public static void SetPendingReclaim(GameState state, string actor, ReclaimRequest? request, DateTimeOffset now)
    {
        state.PendingReclaim = request;
        AddLog(state, new GameLogEntry(now, actor, request is null ? "reclaim_closed" : "reclaim_requested", request?.PlayerId), now);
    }
}

using System.Text.Json;
using LifeCounterAssist.Api.Domain;
using LifeCounterAssist.Api.Infrastructure;
using LifeCounterAssist.Api.Services;
using Microsoft.Extensions.Logging.Abstractions;
using Microsoft.Extensions.Time.Testing;

namespace LifeCounterAssist.Api.Tests;

public sealed class FakeNotifier : IGameNotifier
{
    public List<GameState> Updated { get; } = [];
    public List<IReadOnlyList<GameSummaryDto>> Lists { get; } = [];
    public List<GameState?> Screens { get; } = [];
    public bool Throw { get; set; }

    public Task GameUpdatedAsync(GameState state, CancellationToken ct) { if (Throw) throw new InvalidOperationException("boom"); Updated.Add(state); return Task.CompletedTask; }
    public Task ListChangedAsync(IReadOnlyList<GameSummaryDto> games, CancellationToken ct) { if (Throw) throw new InvalidOperationException("boom"); Lists.Add(games); return Task.CompletedTask; }
    public Task ScreenChangedAsync(GameState? featured, CancellationToken ct) { if (Throw) throw new InvalidOperationException("boom"); Screens.Add(featured); return Task.CompletedTask; }
}

public class GameServiceTests
{
    private readonly FakeNotifier _notifier = new();
    private readonly FakeTimeProvider _clock = new(new DateTimeOffset(2026, 1, 1, 12, 0, 0, TimeSpan.Zero));
    private readonly GameService _service;

    public GameServiceTests() => _service = new GameService(_notifier, _clock, NullLogger<GameService>.Instance);

    private async Task<SeatDto> StartedGameAsync(string host = "Host", string guest = "Guest")
    {
        var seat = await _service.CreateAsync(new CreateGameRequest(host));
        await _service.JoinAsync(seat.Game.Id, new JoinGameRequest(guest));
        await _service.ActAsync(seat.Game.Id, seat.SeatToken, (s, p) => GameRules.Start(s, p, _clock.GetUtcNow()));
        return seat;
    }

    [Fact]
    public async Task Create_ReturnsSeatTokenOf32HexChars()
    {
        var seat = await _service.CreateAsync(new CreateGameRequest("Host"));
        Assert.Equal(32, seat.SeatToken.Length);
        Assert.Matches("^[0-9a-f]{32}$", seat.SeatToken);
    }

    [Fact]
    public async Task Create_ReturnsGameIdOf32HexChars()
    {
        var seat = await _service.CreateAsync(new CreateGameRequest("Host"));
        Assert.Matches("^[0-9a-f]{32}$", seat.Game.Id);
    }

    [Fact]
    public async Task Act_WithThrowingNotifier_DoesNotThrowAndStateIsUpdated()
    {
        var seat = await StartedGameAsync();
        _notifier.Throw = true;
        var target = seat.PlayerId;

        var state = await _service.ActAsync(seat.Game.Id, seat.SeatToken,
            (s, p) => GameRules.AdjustLife(s, p, target, -5, _clock.GetUtcNow()));

        Assert.Equal(35, state.Players.Single(p => p.PlayerId == target).Life);
        Assert.Equal(35, _service.Get(seat.Game.Id).Players.Single(p => p.PlayerId == target).Life);
    }

    [Fact]
    public async Task Tick_WithThrowingNotifier_StillCompletesAllCountdowns()
    {
        var a = await StartedGameAsync("A1", "A2");
        var b = await StartedGameAsync("B1", "B2");
        foreach (var seat in new[] { a, b })
            await _service.ActAsync(seat.Game.Id, seat.SeatToken, (s, p) =>
                GameRules.ToggleConcede(s, p, s.Players.First(x => x.PlayerId != p).PlayerId, _clock.GetUtcNow()));
        _notifier.Throw = true;

        _clock.Advance(TimeSpan.FromSeconds(11));
        await _service.TickAsync();

        Assert.All(new[] { a, b }, seat => Assert.Equal(GameStatus.Finished, _service.Get(seat.Game.Id).Status));
    }

    [Fact]
    public async Task SerializedState_NeverContainsSeatToken()
    {
        var seat = await _service.CreateAsync(new CreateGameRequest("Host"));
        Assert.DoesNotContain(seat.SeatToken, JsonSerializer.Serialize(seat.Game, JsonDefaults.Options));
        Assert.DoesNotContain(seat.SeatToken, JsonSerializer.Serialize(_service.Get(seat.Game.Id), JsonDefaults.Options));
    }

    [Fact]
    public async Task Act_WithUnknownToken_ThrowsInvalidSeat()
    {
        var seat = await _service.CreateAsync(new CreateGameRequest("Host"));
        var ex = await Assert.ThrowsAsync<ForbiddenException>(() =>
            _service.ActAsync(seat.Game.Id, "nope", (_, _) => { }));
        Assert.Equal("invalid_seat", ex.Code);
    }

    [Fact]
    public async Task Act_WithUnknownGame_ThrowsGameNotFound()
    {
        var ex = await Assert.ThrowsAsync<NotFoundException>(() => _service.ActAsync("zzz", "t", (_, _) => { }));
        Assert.Equal("game_not_found", ex.Code);
    }

    [Fact]
    public async Task Join_SameName_ReturnsSamePlayerIdAndNewToken_OldTokenRejected()
    {
        var host = await _service.CreateAsync(new CreateGameRequest("Host"));
        var first = await _service.JoinAsync(host.Game.Id, new JoinGameRequest("Bob"));
        var again = await _service.JoinAsync(host.Game.Id, new JoinGameRequest("bob"));

        Assert.Equal(first.PlayerId, again.PlayerId);
        Assert.NotEqual(first.SeatToken, again.SeatToken);
        await Assert.ThrowsAsync<ForbiddenException>(() =>
            _service.ActAsync(host.Game.Id, first.SeatToken, (_, _) => { }));
        await _service.ActAsync(host.Game.Id, again.SeatToken, (_, _) => { });
    }

    [Fact]
    public async Task Act_BroadcastsGameListAndScreen()
    {
        var seat = await _service.CreateAsync(new CreateGameRequest("Host"));
        _notifier.Updated.Clear(); _notifier.Lists.Clear(); _notifier.Screens.Clear();

        await _service.ActAsync(seat.Game.Id, seat.SeatToken, (_, _) => { });

        Assert.Single(_notifier.Updated);
        Assert.Single(_notifier.Lists);
        Assert.Single(_notifier.Screens);
    }

    [Fact]
    public async Task Featured_PrefersInProgressOverNewerLobby()
    {
        var started = await StartedGameAsync();
        _clock.Advance(TimeSpan.FromMinutes(1));
        await _service.CreateAsync(new CreateGameRequest("Other"));

        Assert.Equal(started.Game.Id, _service.GetFeatured()?.Id);
    }

    [Fact]
    public async Task Featured_ShowsFinishedGameFor30SecondsThenNextLobby()
    {
        var seat = await StartedGameAsync();
        var lobby = await _service.CreateAsync(new CreateGameRequest("Other"));
        await _service.ActAsync(seat.Game.Id, seat.SeatToken, (s, p) => GameRules.Finish(s, p, _clock.GetUtcNow()));

        Assert.Equal(seat.Game.Id, _service.GetFeatured()?.Id);
        _notifier.Screens.Clear();

        _clock.Advance(TimeSpan.FromSeconds(31));
        await _service.TickAsync();

        Assert.Equal(lobby.Game.Id, _service.GetFeatured()?.Id);
        Assert.Equal(lobby.Game.Id, Assert.Single(_notifier.Screens)?.Id);
    }

    [Fact]
    public async Task Tick_CompletesCountdownAfter10Seconds()
    {
        var seat = await StartedGameAsync();
        var loser = _service.Get(seat.Game.Id).Players.First(p => p.PlayerId != seat.PlayerId);
        await _service.ActAsync(seat.Game.Id, seat.SeatToken,
            (s, p) => GameRules.AdjustLife(s, p, loser.PlayerId, -100, _clock.GetUtcNow()));
        Assert.Equal(GameStatus.InProgress, _service.Get(seat.Game.Id).Status);

        _clock.Advance(TimeSpan.FromSeconds(9));
        await _service.TickAsync();
        Assert.Equal(GameStatus.InProgress, _service.Get(seat.Game.Id).Status);

        _clock.Advance(TimeSpan.FromSeconds(2));
        await _service.TickAsync();
        var state = _service.Get(seat.Game.Id);
        Assert.Equal(GameStatus.Finished, state.Status);
        Assert.Equal(seat.PlayerId, state.WinnerPlayerId);
    }

    [Fact]
    public async Task Tick_RemovesFinishedGamesAfter10Minutes()
    {
        var seat = await StartedGameAsync();
        await _service.ActAsync(seat.Game.Id, seat.SeatToken, (s, p) => GameRules.Finish(s, p, _clock.GetUtcNow()));

        _clock.Advance(TimeSpan.FromMinutes(9));
        await _service.TickAsync();
        _ = _service.Get(seat.Game.Id);

        _clock.Advance(TimeSpan.FromMinutes(2));
        await _service.TickAsync();
        Assert.Throws<NotFoundException>(() => _service.Get(seat.Game.Id));
    }

    [Fact]
    public async Task Tick_RemovesCancelledGamesAfter10Minutes()
    {
        var seat = await _service.CreateAsync(new CreateGameRequest("Host"));
        await _service.ActAsync(seat.Game.Id, seat.SeatToken, (s, p) => GameRules.Cancel(s, p, _clock.GetUtcNow()));

        _clock.Advance(TimeSpan.FromMinutes(11));
        await _service.TickAsync();
        Assert.Throws<NotFoundException>(() => _service.Get(seat.Game.Id));
    }

    [Fact]
    public async Task Tick_RemovesIdleGamesAfter6Hours()
    {
        var seat = await StartedGameAsync();

        _clock.Advance(TimeSpan.FromHours(5));
        await _service.TickAsync();
        _ = _service.Get(seat.Game.Id);

        _clock.Advance(TimeSpan.FromHours(1.1));
        await _service.TickAsync();
        Assert.Throws<NotFoundException>(() => _service.Get(seat.Game.Id));
        Assert.Null(_service.GetFeatured());
    }

    [Fact]
    public async Task List_ExcludesFinishedAndCancelled()
    {
        var finished = await StartedGameAsync();
        await _service.ActAsync(finished.Game.Id, finished.SeatToken, (s, p) => GameRules.Finish(s, p, _clock.GetUtcNow()));
        var cancelled = await _service.CreateAsync(new CreateGameRequest("C"));
        await _service.ActAsync(cancelled.Game.Id, cancelled.SeatToken, (s, p) => GameRules.Cancel(s, p, _clock.GetUtcNow()));
        _clock.Advance(TimeSpan.FromSeconds(1));
        var lobby = await _service.CreateAsync(new CreateGameRequest("L"));

        Assert.Equal(lobby.Game.Id, Assert.Single(_service.List()).Id);
    }

    [Fact]
    public async Task Act_AfterLeave_OldTokenIsRejected()
    {
        var host = await _service.CreateAsync(new CreateGameRequest("Host"));
        var guest = await _service.JoinAsync(host.Game.Id, new JoinGameRequest("Guest"));
        await _service.ActAsync(host.Game.Id, guest.SeatToken, (s, p) => GameRules.Leave(s, p, _clock.GetUtcNow()));

        var ex = await Assert.ThrowsAsync<ForbiddenException>(() =>
            _service.ActAsync(host.Game.Id, guest.SeatToken, (_, _) => { }));
        Assert.Equal("invalid_seat", ex.Code);
    }

    [Fact]
    public async Task Join_Reclaim_FlagsSeatAsReclaimed()
    {
        var host = await _service.CreateAsync(new CreateGameRequest("Host"));
        var first = await _service.JoinAsync(host.Game.Id, new JoinGameRequest("Bob"));
        var again = await _service.JoinAsync(host.Game.Id, new JoinGameRequest("bob"));

        Assert.False(host.Reclaimed);
        Assert.False(first.Reclaimed);
        Assert.True(again.Reclaimed);
    }

    [Fact]
    public async Task Create_WithTooManyActiveGames_ThrowsTooManyGames()
    {
        for (var i = 0; i < 20; i++) await _service.CreateAsync(new CreateGameRequest($"H{i}"));

        var ex = await Assert.ThrowsAsync<DomainException>(() => _service.CreateAsync(new CreateGameRequest("Extra")));
        Assert.Equal("too_many_games", ex.Code);
    }

    [Fact]
    public async Task Create_FinishedAndCancelledGamesDoNotCountTowardCap()
    {
        var first = await _service.CreateAsync(new CreateGameRequest("H0"));
        await _service.ActAsync(first.Game.Id, first.SeatToken, (s, p) => GameRules.Cancel(s, p, _clock.GetUtcNow()));
        for (var i = 1; i < 20; i++) await _service.CreateAsync(new CreateGameRequest($"H{i}"));

        await _service.CreateAsync(new CreateGameRequest("Extra"));
    }

    private static readonly CommanderInfo Atraxa = new("Atraxa", "https://cards.scryfall.io/art_crop/front/a.jpg", "Marta Nael");
    private static readonly CommanderInfo Edgar = new("Edgar Markov", "https://cards.scryfall.io/art_crop/front/e.jpg", "Svetlin Velinov");

    [Fact]
    public async Task Join_ReclaimWithNewCommander_Broadcasts()
    {
        var host = await _service.CreateAsync(new CreateGameRequest("Host"));
        await _service.JoinAsync(host.Game.Id, new JoinGameRequest("Bob", Atraxa));
        var before = _notifier.Updated.Count;

        var again = await _service.JoinAsync(host.Game.Id, new JoinGameRequest("bob", Edgar));

        Assert.True(again.Reclaimed);
        Assert.Equal(before + 1, _notifier.Updated.Count);
        Assert.Equal(Edgar, _notifier.Updated[^1].FindPlayer(again.PlayerId)!.Commander);
        Assert.Equal(Edgar, _service.Get(host.Game.Id).FindPlayer(again.PlayerId)!.Commander);
    }

    [Fact]
    public async Task Join_ReclaimWithoutCommander_DoesNotBroadcast()
    {
        var host = await _service.CreateAsync(new CreateGameRequest("Host"));
        await _service.JoinAsync(host.Game.Id, new JoinGameRequest("Bob", Atraxa));
        var before = _notifier.Updated.Count;

        var again = await _service.JoinAsync(host.Game.Id, new JoinGameRequest("bob"));

        Assert.Equal(before, _notifier.Updated.Count);
        Assert.Equal(Atraxa, again.Game.FindPlayer(again.PlayerId)!.Commander);
    }

    [Fact]
    public async Task Create_WithBadCommander_ThrowsAndCreatesNothing()
    {
        var ex = await Assert.ThrowsAsync<DomainException>(() =>
            _service.CreateAsync(new CreateGameRequest("Host", 40, new CommanderInfo("X", "https://evil.example/x.jpg", ""))));
        Assert.Equal("invalid_commander", ex.Code);
        Assert.Empty(_service.List());
    }

    [Fact]
    public async Task Create_WithCommander_SurvivesCloneToSeat()
    {
        var host = await _service.CreateAsync(new CreateGameRequest("Host", 40, Atraxa));
        Assert.Equal(Atraxa, host.Game.Players[0].Commander);
    }

    [Fact]
    public async Task Join_ReclaimWithSameCommander_DoesNotBroadcast()
    {
        var host = await _service.CreateAsync(new CreateGameRequest("Host"));
        await _service.JoinAsync(host.Game.Id, new JoinGameRequest("Bob", Atraxa));
        var before = _notifier.Updated.Count;

        await _service.JoinAsync(host.Game.Id, new JoinGameRequest("bob", Atraxa with { }));

        Assert.Equal(before, _notifier.Updated.Count);
    }

    [Fact]
    public async Task Act_AcknowledgedSequence_IsInTheBroadcastState()
    {
        var host = await StartedGameAsync();
        await _service.ActAsync(host.Game.Id, host.SeatToken, (s, p) =>
        {
            GameRules.AdjustLife(s, p, p, -10, _clock.GetUtcNow());
            GameRules.Acknowledge(s, p, 42);
        });

        var broadcast = _notifier.Updated[^1].FindPlayer(host.PlayerId)!;
        Assert.Equal(30, broadcast.Life);
        Assert.Equal(42, broadcast.AckSeq);
    }

    // Turn tracking and Blitz

    private async Task<SeatDto> StartedBlitzAsync(BlitzSettings blitz)
    {
        var seat = await _service.CreateAsync(new CreateGameRequest("Host", Mode: GameMode.Blitz, Blitz: blitz));
        await _service.JoinAsync(seat.Game.Id, new JoinGameRequest("Guest"));
        await _service.JoinAsync(seat.Game.Id, new JoinGameRequest("Third"));
        await _service.ActAsync(seat.Game.Id, seat.SeatToken, (s, p) => GameRules.Start(s, p, _clock.GetUtcNow()));
        return seat;
    }

    [Fact]
    public async Task Create_WithBlitz_StoresSettings()
    {
        var seat = await _service.CreateAsync(new CreateGameRequest("Host", Mode: GameMode.Blitz, Blitz: new BlitzSettings(15, true)));
        Assert.Equal(GameMode.Blitz, seat.Game.Mode);
        Assert.Equal(new BlitzSettings(15, true), seat.Game.Blitz);
    }

    [Fact]
    public async Task Get_StampsServerTime()
    {
        var seat = await _service.CreateAsync(new CreateGameRequest("Host"));
        _clock.Advance(TimeSpan.FromSeconds(42));
        Assert.Equal(_clock.GetUtcNow(), _service.Get(seat.Game.Id).ServerTime);
    }

    [Fact]
    public async Task Broadcast_StampsServerTime()
    {
        await _service.CreateAsync(new CreateGameRequest("Host"));
        Assert.Equal(_clock.GetUtcNow(), _notifier.Updated[^1].ServerTime);
    }

    [Fact]
    public async Task Tick_AppliesPenaltyAndBroadcasts()
    {
        var seat = await StartedBlitzAsync(new BlitzSettings(15, true));
        var before = _notifier.Updated.Count;
        _clock.Advance(TimeSpan.FromSeconds(17));
        await _service.TickAsync();
        Assert.Equal(38, _service.Get(seat.Game.Id).FindPlayer(seat.PlayerId)!.Life);
        Assert.Equal(before + 1, _notifier.Updated.Count);
    }

    [Fact]
    public async Task Tick_CompletesPendingSkip()
    {
        var seat = await StartedBlitzAsync(new BlitzSettings(30, false));
        await _service.ActAsync(seat.Game.Id, seat.SeatToken, (s, p) => GameRules.AdjustLife(s, p, p, -40, _clock.GetUtcNow()));
        _clock.Advance(GameRules.TurnSkipDelay);
        await _service.TickAsync();
        Assert.NotEqual(seat.PlayerId, _service.Get(seat.Game.Id).Turn!.ActivePlayerId);
    }

    [Fact]
    public async Task Tick_NothingDue_NoBroadcast()
    {
        await StartedBlitzAsync(new BlitzSettings(30, true));
        var before = _notifier.Updated.Count;
        _clock.Advance(TimeSpan.FromSeconds(5));
        await _service.TickAsync();
        Assert.Equal(before, _notifier.Updated.Count);
    }

    private async Task<List<SeatDto>> TreacheryGameAsync(int players = 4)
    {
        var host = await _service.CreateAsync(new CreateGameRequest("Host"));
        var seats = new List<SeatDto> { host };
        for (var i = 1; i < players; i++) seats.Add(await _service.JoinAsync(host.Game.Id, new JoinGameRequest($"P{i}")));
        await _service.ActAsync(host.Game.Id, host.SeatToken, (s, p) =>
            GameRules.UpdateSettings(s, p, new GameSettings(40, GameMode.Normal, null, new TreacherySettings(true)), _clock.GetUtcNow()));
        await _service.ActAsync(host.Game.Id, host.SeatToken, (s, p) => GameRules.Start(s, p, _clock.GetUtcNow(), new Random(1)));
        return seats;
    }

    private static void AssertOnlyLeaderVisible(GameState? g)
    {
        Assert.NotNull(g);
        var only = Assert.Single(g.Identities);
        Assert.Equal(TreacheryRole.Leader, only.Role);
        using var doc = JsonDocument.Parse(JsonSerializer.Serialize(g, JsonDefaults.Options));
        var ids = doc.RootElement.GetProperty("identities").EnumerateArray().Select(e => e.GetProperty("playerId").GetString()).ToList();
        Assert.Equal([only.PlayerId], ids);
    }

    [Fact]
    public async Task Treachery_NoHiddenIdentityLeaves()
    {
        var seats = await TreacheryGameAsync();
        var id = seats[0].Game.Id;
        AssertOnlyLeaderVisible(_notifier.Updated[^1]);
        AssertOnlyLeaderVisible(_notifier.Screens[^1]);
        AssertOnlyLeaderVisible(_service.Get(id));
        AssertOnlyLeaderVisible(_service.GetFeatured());
        var acted = await _service.ActAsync(id, seats[1].SeatToken, (s, p) => GameRules.AdjustPoison(s, p, p, 1, _clock.GetUtcNow()));
        AssertOnlyLeaderVisible(acted);
        var reclaimed = await _service.JoinAsync(id, new JoinGameRequest("Host"));
        AssertOnlyLeaderVisible(reclaimed.Game);
    }

    [Fact]
    public async Task GetIdentity_ReturnsOwnIdentityOnly()
    {
        var seats = await TreacheryGameAsync();
        foreach (var seat in seats)
            Assert.Equal(seat.PlayerId, _service.GetIdentity(seat.Game.Id, seat.SeatToken)!.PlayerId);
        var ex = Assert.Throws<ForbiddenException>(() => _service.GetIdentity(seats[0].Game.Id, "bogus"));
        Assert.Equal("invalid_seat", ex.Code);
    }

    [Fact]
    public async Task GetIdentity_NotTreachery_Null()
    {
        var seat = await StartedGameAsync();
        Assert.Null(_service.GetIdentity(seat.Game.Id, seat.SeatToken));
    }

    private Task<GameState> Poke(SeatDto seat) =>
        _service.ActAsync(seat.Game.Id, seat.SeatToken, (s, p) => GameRules.AdjustPoison(s, p, p, 0, _clock.GetUtcNow()));

    [Fact]
    public async Task Join_TreacheryInProgress_ReclaimOfOther_NeedsHost()
    {
        var seats = await TreacheryGameAsync();
        var ex = await Assert.ThrowsAsync<DomainException>(() => _service.JoinAsync(seats[0].Game.Id, new JoinGameRequest("p1")));
        Assert.Equal("reclaim_needs_host", ex.Code);
        await Poke(seats[1]);
    }

    [Fact]
    public async Task Join_TreacheryInProgress_HostReclaim_Allowed()
    {
        var seats = await TreacheryGameAsync();
        var seat = await _service.JoinAsync(seats[0].Game.Id, new JoinGameRequest("Host"));
        Assert.True(seat.Reclaimed);
        Assert.Equal(seats[0].PlayerId, seat.PlayerId);
    }

    [Fact]
    public async Task Join_NotTreachery_ReclaimUnchanged()
    {
        var seat = await StartedGameAsync();
        var again = await _service.JoinAsync(seat.Game.Id, new JoinGameRequest("Guest"));
        Assert.True(again.Reclaimed);
    }

    [Fact]
    public async Task Join_TreacheryLobby_ReclaimUnchanged()
    {
        var host = await _service.CreateAsync(new CreateGameRequest("Host"));
        await _service.JoinAsync(host.Game.Id, new JoinGameRequest("Bea"));
        await _service.ActAsync(host.Game.Id, host.SeatToken, (s, p) =>
            GameRules.UpdateSettings(s, p, new GameSettings(40, GameMode.Normal, null, new TreacherySettings(true)), _clock.GetUtcNow()));
        var again = await _service.JoinAsync(host.Game.Id, new JoinGameRequest("Bea"));
        Assert.True(again.Reclaimed);
    }

    [Fact]
    public async Task Reclaim_Request_SetsPendingAndBroadcasts()
    {
        var seats = await TreacheryGameAsync();
        var ticket = await _service.RequestReclaimAsync(seats[0].Game.Id, "p1");
        Assert.Equal(seats[1].PlayerId, ticket.PlayerId);
        var pending = _notifier.Updated[^1].PendingReclaim!;
        Assert.Equal(seats[1].PlayerId, pending.PlayerId);
        Assert.Equal(_clock.GetUtcNow() + TimeSpan.FromMinutes(2), pending.ExpiresAt);
    }

    [Fact]
    public async Task Reclaim_Approve_CollectGivesNewSeat_OldTokenInvalid()
    {
        var seats = await TreacheryGameAsync();
        var id = seats[0].Game.Id;
        var ticket = await _service.RequestReclaimAsync(id, "P1");
        await _service.ResolveReclaimAsync(id, seats[0].SeatToken, true);
        Assert.Null(_notifier.Updated[^1].PendingReclaim);
        var seat = await _service.CollectReclaimAsync(id, ticket.RequestToken);
        Assert.True(seat.Reclaimed);
        Assert.Equal(seats[1].PlayerId, seat.PlayerId);
        AssertOnlyLeaderVisible(seat.Game);
        Assert.Equal(seats[1].PlayerId, _service.GetIdentity(id, seat.SeatToken)!.PlayerId);
        var old = await Assert.ThrowsAsync<ForbiddenException>(() => Poke(seats[1]));
        Assert.Equal("invalid_seat", old.Code);
        var twice = await Assert.ThrowsAsync<DomainException>(() => _service.CollectReclaimAsync(id, ticket.RequestToken));
        Assert.Equal("reclaim_expired", twice.Code);
    }

    [Fact]
    public async Task Reclaim_CollectBeforeDecision_Pending()
    {
        var seats = await TreacheryGameAsync();
        var ticket = await _service.RequestReclaimAsync(seats[0].Game.Id, "P1");
        var ex = await Assert.ThrowsAsync<DomainException>(() => _service.CollectReclaimAsync(seats[0].Game.Id, ticket.RequestToken));
        Assert.Equal("reclaim_pending", ex.Code);
    }

    [Fact]
    public async Task Reclaim_Refuse_CollectRefused()
    {
        var seats = await TreacheryGameAsync();
        var id = seats[0].Game.Id;
        var ticket = await _service.RequestReclaimAsync(id, "P1");
        await _service.ResolveReclaimAsync(id, seats[0].SeatToken, false);
        var ex = await Assert.ThrowsAsync<DomainException>(() => _service.CollectReclaimAsync(id, ticket.RequestToken));
        Assert.Equal("reclaim_refused", ex.Code);
        await Poke(seats[1]);
    }

    [Fact]
    public async Task Reclaim_NotHost_Forbidden()
    {
        var seats = await TreacheryGameAsync();
        await _service.RequestReclaimAsync(seats[0].Game.Id, "P1");
        var ex = await Assert.ThrowsAsync<ForbiddenException>(() => _service.ResolveReclaimAsync(seats[0].Game.Id, seats[2].SeatToken, true));
        Assert.Equal("host_only", ex.Code);
    }

    [Fact]
    public async Task Reclaim_Expires_AfterTwoMinutes()
    {
        var seats = await TreacheryGameAsync();
        var id = seats[0].Game.Id;
        var ticket = await _service.RequestReclaimAsync(id, "P1");
        _clock.Advance(TimeSpan.FromMinutes(2) + TimeSpan.FromSeconds(1));
        await _service.TickAsync();
        Assert.Null(_service.Get(id).PendingReclaim);
        var ex = await Assert.ThrowsAsync<DomainException>(() => _service.CollectReclaimAsync(id, ticket.RequestToken));
        Assert.Equal("reclaim_expired", ex.Code);
    }

    [Fact]
    public async Task Reclaim_NewRequest_ReplacesOld()
    {
        var seats = await TreacheryGameAsync();
        var id = seats[0].Game.Id;
        var first = await _service.RequestReclaimAsync(id, "P1");
        await _service.RequestReclaimAsync(id, "P2");
        Assert.Equal(seats[2].PlayerId, _service.Get(id).PendingReclaim!.PlayerId);
        var ex = await Assert.ThrowsAsync<DomainException>(() => _service.CollectReclaimAsync(id, first.RequestToken));
        Assert.Equal("reclaim_expired", ex.Code);
    }

    // Hidden player ids may appear only where every player is listed anyway (players, log, turn, seats).
    private static void AssertNoHiddenIdOutsidePlayerData(GameState g, IEnumerable<string> hiddenIds)
    {
        var node = System.Text.Json.Nodes.JsonNode.Parse(JsonSerializer.Serialize(g, JsonDefaults.Options))!.AsObject();
        foreach (var key in new[] { "players", "log", "turn", "firstPlayerId", "hostPlayerId", "pendingReclaim" }) node.Remove(key);
        var rest = node.ToJsonString();
        foreach (var id in hiddenIds) Assert.DoesNotContain(id, rest);
    }

    [Fact]
    public async Task Treachery_PendingOutcome_DoesNotNameHiddenWinners()
    {
        var seats = await TreacheryGameAsync(6);
        var id = seats[0].Game.Id;
        var full = typeof(GameService).GetField("_games", System.Reflection.BindingFlags.NonPublic | System.Reflection.BindingFlags.Instance)!
            .GetValue(_service) as System.Collections.Concurrent.ConcurrentDictionary<string, GameState>;
        var identities = full![id].Identities;
        var leader = identities.Single(i => i.Role == TreacheryRole.Leader).PlayerId;
        var hidden = identities.Where(i => i.Role != TreacheryRole.Leader).Select(i => i.PlayerId).ToList();

        await _service.ActAsync(id, seats[0].SeatToken, (s, p) => GameRules.AdjustLife(s, p, leader, -40, _clock.GetUtcNow()));
        Assert.NotNull(full[id].PendingOutcome);
        AssertNoHiddenIdOutsidePlayerData(_notifier.Updated[^1], hidden);
        AssertNoHiddenIdOutsidePlayerData(_service.Get(id), hidden);

        await _service.ActAsync(id, seats[0].SeatToken, (s, p) => GameRules.CancelPendingFinish(s, p, _clock.GetUtcNow()));
        Assert.NotNull(full[id].SuppressedOutcome);
        AssertNoHiddenIdOutsidePlayerData(_notifier.Updated[^1], hidden);
    }
}

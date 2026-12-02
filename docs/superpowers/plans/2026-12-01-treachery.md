# Treachery Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Hidden-role Treachery mode (roles, identity cards with French text, secret delivery, reveal, team victory), game settings moved to the lobby, and host-approved seat reclaim during Treachery games.

**Architecture:** The server keeps every identity in `GameState.Identities` but only ever sends a *public copy* with unrevealed identities removed; a seat owner fetches their own identity through an authenticated hub call. Pure rules (`GameRules`) deal roles, reveal on elimination, and evaluate the team outcome through the existing finish countdown. Reclaims of a hidden seat become requests the host approves; the requester collects the new seat with a secret request token.

**Tech Stack:** ASP.NET Core .NET 10 + SignalR, xUnit; React 19 + Vite + Tailwind 4 (Grimoire tokens), i18next fr/en; Playwright scripts (headless Chromium in `~/.playwright-tools`) for end-to-end checks.

**Spec:** `docs/superpowers/specs/2026-12-01-treachery-design.md`

## Global Constraints

- Players 4–8 for Treachery. Distribution: 4 → 1L 0G 2A 1T; 5 → 1L 1G 2A 1T; 6 → 1L 1G 3A 1T; 7 → 1L 2G 3A 1T; 8 → 1L 2G 3A 2T.
- Leader revealed at start and is the first player. Each Traitor is its own team.
- No hidden identity may ever leave the server except to its own seat (game group broadcast, `Watch`, `WatchScreen`, `GET /api/games/{id}`, create/join/collect responses).
- Card catalog: 62 cards from `https://mtgtreachery.net/rules/oracle/treachery-cards.json`; ids by role: Guardian 1–18, Traitor 19–31, Assassin 32–49, Leader 50–62.
- French vocabulary: Unveil → « Révélation {N} » (verb « révéler »), Undercover → « Infiltré », counter → contrecarrer, exile → exiler, instant → éphémère, sorcery → rituel, counter (marker) → marqueur.
- Objective lines (FR / EN): Leader « Survivre et éliminer tous les Assassins et Traîtres. » / "Survive and eliminate every Assassin and Traitor." · Gardien « Protéger le Leader : gagnez avec lui. » / "Protect the Leader: you win with them." · Assassin « Éliminer le Leader. » / "Eliminate the Leader." · Traître « Être le dernier en vie. » / "Be the last one standing."
- Role colors only on revealed identities: Leader `brass`, Guardian `#8FB3A2`, Assassin `ember`, Traitor `#9B7BB8`. The hidden-identity UI is identical for every role.
- Reclaim request expires after 2 minutes; a new request replaces the pending one; the host reclaiming their own seat needs no approval.
- Host « Terminer la partie » in Treachery: no winner, every identity revealed.
- Existing behaviour unchanged for non-Treachery games (reclaim, finish, first player).
- Backend tests: `dotnet test backend/LifeCounterAssist.slnx` (stop any running API first — it locks the exe). Frontend: `npm run build` in `frontend`.

## Review Focus

1. A hidden identity leaking through a path other than the game broadcast (REST `GET`, `WatchScreen`, the `SeatDto` returned by join/create/collect, the state returned by `Watch`) — every outbound path must be redacted (Task 3 test covers each).
2. A player revived by a host life correction after elimination — their identity must stay revealed and the pending outcome must re-evaluate (Task 4 test).
3. A reclaim approved while the requester's page was closed — the approved seat must still be collectable until expiry, and only once (Task 5 test).
4. Lobby settings changed after players joined — every seated player's life follows the new starting life; switching Blitz → Normal clears Blitz settings (Task 1 test).
5. Peek overlay staying visible when the app goes to background mid-hold (`visibilitychange`) — must hide (Task 8 e2e check).

---

### Task 1: Game settings editable in the lobby (backend)

**Files:**
- Modify: `backend/src/LifeCounterAssist.Api/Domain/GameState.cs`, `Domain/GameRules.cs`, `Hubs/GameHub.cs`
- Test: `backend/src/LifeCounterAssist.Api.Tests/GameRulesTests.cs`

**Interfaces:**
- Produces: `public sealed record TreacherySettings(bool WithPowers);` (Domain/Treachery.cs, created here) · `GameState.Treachery : TreacherySettings?` · `public sealed record GameSettings(int StartingLife, GameMode Mode, BlitzSettings? Blitz, TreacherySettings? Treachery);` · `GameRules.UpdateSettings(GameState state, string actor, GameSettings settings, DateTimeOffset now)` · hub `UpdateSettings(string gameId, string seatToken, GameSettings settings)`.

- [ ] **Step 1: Failing tests** in `GameRulesTests.cs`:
  - `UpdateSettings_HostInLobby_AppliesAndResetsLife`: lobby with 2 players at 40, `UpdateSettings(host, new(30, Blitz, new(15, true), new(true)))` → `StartingLife == 30`, every `Life == 30`, `Mode == Blitz`, `Blitz == new(15, true)`, `Treachery == new(true)`, `Version` increased.
  - `UpdateSettings_Normal_ClearsBlitz`: from Blitz to `new(40, Normal, new(30,false), null)` → `Blitz == null`, `Treachery == null`.
  - `UpdateSettings_NotHost_Throws` → `ForbiddenException` code `host_only`.
  - `UpdateSettings_AfterStart_Throws` → `game_already_started`.
  - `UpdateSettings_InvalidLife_Throws` (life 35) → `invalid_starting_life`; `UpdateSettings_InvalidBlitz_Throws` (base 20) → `invalid_blitz`.
- [ ] **Step 2:** `dotnet test` → the new tests fail to compile (`UpdateSettings` missing).
- [ ] **Step 3:** Implement. Reuse the validation `Create` already applies (extract a private `ValidateSettings`); `Create` gains an optional `TreacherySettings? treachery = null` passed through. Hub method calls `games.ActAsync(gameId, seatToken, (s, p) => GameRules.UpdateSettings(s, p, settings, clock.GetUtcNow()))`.
- [ ] **Step 4:** `dotnet test` → all pass.
- [ ] **Step 5:** Commit `feat: game settings editable in the lobby`.

### Task 2: Treachery roles, catalog and dealing (backend)

**Files:**
- Create: `backend/src/LifeCounterAssist.Api/Domain/Treachery.cs`, `Domain/GameRules.Treachery.cs`
- Modify: `Domain/GameState.cs`, `Domain/GameRules.cs` (`Start`), `Hubs/GameHub.cs` (`StartGame` passes `Random.Shared`)
- Test: `backend/src/LifeCounterAssist.Api.Tests/TreacheryRulesTests.cs` (new)

**Interfaces:**
- Consumes: `TreacherySettings`, `GameState.Treachery` (Task 1).
- Produces (Domain/Treachery.cs): `enum TreacheryRole { Leader, Guardian, Assassin, Traitor }` · `enum TreacheryTeam { Leader, Assassins, Traitor }` · `class IdentityState { required string PlayerId; TreacheryRole Role; int? CardId; bool Revealed; }` · `static class TreacheryCatalog { IReadOnlyList<int> CardIds(TreacheryRole role); }` (ranges from Global Constraints) · `GameState.Identities : List<IdentityState> = []` · `GameRules.TreacheryDistribution(int players) : (int Leader, int Guardian, int Assassin, int Traitor)` · `GameRules.Start(GameState state, string actor, DateTimeOffset now, Random? random = null)`.

- [ ] **Step 1: Failing tests** in `TreacheryRulesTests.cs`:
  - `Distribution_MatchesOfficialTable` — theory over 4..8 with the exact tuples from Global Constraints.
  - `Catalog_HasOfficialCounts` — 13 / 18 / 18 / 13, all 62 ids distinct.
  - `Start_Treachery_UnderFourPlayers_Throws` (3 players) → `treachery_needs_players`.
  - `Start_Treachery_DealsDistribution` (6 players, seeded `new Random(1)`) → one identity per player, role counts 1/1/3/1, only the Leader `Revealed`.
  - `Start_WithPowers_DealsDistinctCardsOfTheRole` → every `CardId` non-null, in `CardIds(role)`, all distinct; `Start_WithoutPowers_NoCards` → all `CardId == null`.
  - `Start_Treachery_LeaderStarts` → `FirstPlayerId` and `Turn.ActivePlayerId` equal the Leader's player.
  - `Start_NotTreachery_NoIdentities`.
- [ ] **Step 2:** `dotnet test` → fail (types missing).
- [ ] **Step 3:** Implement dealing inside `Start` when `state.Treachery != null` (before `StartTurns`), shuffling roles and cards with the given `Random` (`random ?? Random.Shared`).
- [ ] **Step 4:** `dotnet test` → pass.
- [ ] **Step 5:** Commit `feat: deal Treachery roles and identity cards`.

### Task 3: Secret by construction, my identity, voluntary reveal (backend)

**Files:**
- Modify: `Services/GameService.cs`, `Hubs/GameHub.cs`, `Domain/GameRules.Treachery.cs`, `Domain/GameRules.cs` (`Finish`, `CompletePendingFinish`, `RefreshPendingFinish`)
- Test: `GameServiceTests.cs`, `TreacheryRulesTests.cs`

**Interfaces:**
- Consumes: Task 2 types.
- Produces: `GameRules.Redact(GameState copy)` (removes identities with `Revealed == false`) · `GameService.GetIdentity(string gameId, string seatToken) : IdentityState?` (`ForbiddenException("invalid_seat")` for a bad token) · `GameRules.RevealIdentity(GameState state, string actor, DateTimeOffset now)` · hub `MyIdentity(string gameId, string seatToken) : IdentityState?`, hub `RevealIdentity(string gameId, string seatToken)`.

- [ ] **Step 1: Failing tests:**
  - Service `Treachery_NoHiddenIdentityLeaves` — 4-player Treachery game started via service; assert that the last notifier `Updated` state, `Get(id)`, `GetFeatured()`, the `SeatDto.Game` of a fresh `JoinAsync` reclaim by the **host** name, and the state returned by `ActAsync` each contain exactly the revealed identities (only the Leader) — serialize each with `JsonDefaults` options and assert no other player id appears inside `"identities"`.
  - Service `GetIdentity_ReturnsOwnIdentityOnly` — each seat token returns its own `PlayerId`; bogus token → `invalid_seat`.
  - Rules `Elimination_RevealsIdentity` — Assassin to 0 life → `Revealed`; `Revive_KeepsRevealed` — host gives +5 back → still `Revealed`.
  - Rules `RevealIdentity_WithPowers_Reveals`; `RevealIdentity_WithoutPowers_Throws` (`powers_only`); `RevealIdentity_NotTreachery_Throws` (`treachery_only`).
  - Rules `Finish_Treachery_RevealsAll_NoWinner` — host `Finish` → all `Revealed`, `WinnerPlayerId == null`.
- [ ] **Step 2:** `dotnet test` → fail.
- [ ] **Step 3:** Implement: one private `PublicCopy(GameState)` (= `Clone` + `Redact`) in `GameService`, used for **every** outbound state (`Get`, `GetFeatured`, `BroadcastAsync`, `SeatDto` in create/join, `ActAsync` return); `_games` keeps the full state. Reveal-on-elimination runs in `RefreshPendingFinish`; reveal-all whenever status becomes `Finished`.
- [ ] **Step 4:** `dotnet test` → pass.
- [ ] **Step 5:** Commit `feat: keep Treachery identities secret and reveal on elimination`.

### Task 4: Team victory through the finish countdown (backend)

**Files:**
- Modify: `Domain/GameState.cs`, `Domain/GameRules.Treachery.cs`, `Domain/GameRules.cs` (`RefreshPendingWinner`, `CancelPendingFinish`, `CompletePendingFinish`)
- Test: `TreacheryRulesTests.cs`

**Interfaces:**
- Produces: `public sealed record TreacheryOutcome(TreacheryTeam? Team, IReadOnlyList<string> Winners);` (`Team == null` = nobody wins) · `GameRules.EvaluateTreachery(GameState state) : TreacheryOutcome?` (null = game goes on) · `GameState.WinningTeam : TreacheryTeam?`, `GameState.WinnerPlayerIds : List<string>`, `GameState.PendingOutcome : TreacheryOutcome?`, plus a suppressed-outcome field mirroring `SuppressedWinnerPlayerId`.

Outcome rules (alive = not eliminated):
1. No one alive → nobody.
2. Leader alive, no Assassin and no Traitor alive → `Leader` team; winners = Leader + every Guardian (alive or not).
3. Leader eliminated and ≥1 Assassin alive → `Assassins`; winners = every Assassin.
4. Exactly one player alive and it is a Traitor → `Traitor`; winners = that Traitor.
5. Leader eliminated, no Assassin alive, no Traitor alive → nobody.
6. Otherwise → null.

- [ ] **Step 1: Failing tests:** one `[Fact]` per rule above (names `Outcome_NobodyAlive_Nobody`, `Outcome_LeaderSurvives_LeaderTeamWithDeadGuardian`, `Outcome_LeaderDead_AssassinAlive_Assassins`, `Outcome_LastTraitor_Wins`, `Outcome_OnlyGuardiansLeft_Nobody`, `Outcome_LeaderAndTraitorAlive_Continues`), plus:
  - `Pending_TreacheryOutcome_StartsCountdown_ThenFinishes` — Leader killed with an Assassin alive → `PendingFinishAt == now + FinishCountdown`; `CompletePendingFinish` at that time → `Finished`, `WinningTeam == Assassins`, `WinnerPlayerIds` = assassins, all revealed.
  - `Pending_RevivedLeader_ClearsCountdown` — host gives the Leader life back during the countdown → `PendingFinishAt == null`.
  - `Pending_Cancelled_DoesNotRestartForSameOutcome`.
  - `NotTreachery_LastStanding_Unchanged` (existing behaviour).
- [ ] **Step 2:** `dotnet test` → fail.
- [ ] **Step 3:** Implement: in Treachery games `RefreshPendingWinner` uses `EvaluateTreachery` instead of “one alive”; compare outcomes by team + winners set.
- [ ] **Step 4:** `dotnet test` → pass.
- [ ] **Step 5:** Commit `feat: Treachery team victory`.

### Task 5: Host-approved reclaim (backend)

**Files:**
- Modify: `Domain/GameState.cs`, `Domain/GameRules.cs` (`Join`), `Services/GameService.cs` (`JoinAsync`, `TickAsync`), `Hubs/GameHub.cs`, `Endpoints/ApiEndpoints.cs`
- Test: `GameServiceTests.cs`

**Interfaces:**
- Produces: `public sealed record ReclaimRequest(string PlayerId, DateTimeOffset ExpiresAt);` · `GameState.PendingReclaim : ReclaimRequest?` (public: the host sees it) · `public sealed record ReclaimTicketDto(string RequestToken, string PlayerId);` · `GameService.RequestReclaimAsync(string gameId, string name, CancellationToken ct) : Task<ReclaimTicketDto>` · `GameService.ResolveReclaimAsync(string gameId, string seatToken, bool approve, CancellationToken ct) : Task` · `GameService.CollectReclaimAsync(string gameId, string requestToken, CancellationToken ct) : Task<SeatDto>` · REST `POST /api/games/{id}/reclaims` body `{ name }` → ticket, `POST /api/games/{id}/reclaims/collect` body `{ requestToken }` → seat · hub `ResolveReclaim(string gameId, string seatToken, bool approve)`.
- Error codes: `reclaim_needs_host` (join refused), `reclaim_pending`, `reclaim_refused`, `reclaim_expired`, `host_only`.

- [ ] **Step 1: Failing tests** (service, fake clock):
  - `Join_TreacheryInProgress_ReclaimOfOther_NeedsHost` → `reclaim_needs_host`; old token still valid.
  - `Join_TreacheryInProgress_HostReclaim_Allowed`; `Join_NotTreachery_ReclaimUnchanged`; `Join_TreacheryLobby_ReclaimUnchanged`.
  - `Reclaim_Request_SetsPendingAndBroadcasts` → `PendingReclaim.PlayerId`, `ExpiresAt == now + 2 min`.
  - `Reclaim_Approve_CollectGivesNewSeat_OldTokenInvalid` → collect returns `SeatDto` with `Reclaimed == true` and a public (redacted) game; old token → `invalid_seat`; second collect → `reclaim_expired`.
  - `Reclaim_CollectBeforeDecision_Pending`; `Reclaim_Refuse_CollectRefused`; `Reclaim_NotHost_Forbidden`.
  - `Reclaim_Expires_AfterTwoMinutes` (tick at +2 min +1 s → `PendingReclaim == null`, collect → `reclaim_expired`).
  - `Reclaim_NewRequest_ReplacesOld` (first ticket → `reclaim_expired`).
- [ ] **Step 2:** `dotnet test` → fail.
- [ ] **Step 3:** Implement: requests live in `GameService` (`_reclaims[gameId]` with request token, player, status, expiry, approved seat token); `PendingReclaim` in the state mirrors the pending one for the host UI. Approval rotates the seat token exactly like today's reclaim.
- [ ] **Step 4:** `dotnet test` → pass.
- [ ] **Step 5:** Commit `feat: host approves seat reclaims in Treachery games`.

### Task 6: Frontend plumbing and lobby settings

**Files:**
- Modify: `frontend/src/api/types.ts`, `api/hub.ts`, `api/client.ts`, `pages/CreateGamePage.tsx`, `components/GameLobby.tsx`, `components/SeatTable.tsx`, `i18n/fr.ts`, `i18n/en.ts`
- Create: `frontend/src/components/GameSettingsForm.tsx`

**Interfaces:**
- Consumes: backend DTO shapes from Tasks 1–5 (camelCase JSON, enums as strings).
- Produces: TS types `TreacheryRole`, `TreacheryTeam`, `IdentityState`, `TreacherySettings`, `GameSettings`, `ReclaimRequest`, `ReclaimTicket`, new `GameState` fields · `gameHub.updateSettings(gameId, seatToken, settings)`, `gameHub.myIdentity(gameId, seatToken): Promise<IdentityState | null>`, `gameHub.revealIdentity(gameId, seatToken)`, `gameHub.resolveReclaim(gameId, seatToken, approve)` · `api.requestReclaim(id, name): Promise<ReclaimTicket>`, `api.collectReclaim(id, requestToken, name): Promise<SeatDto>` (saves the seat like `joinGame`) · `GameSettingsForm({ value, onChange, disabled })`.

- [ ] **Step 1:** Move the life / mode / Blitz controls from `CreateGamePage` into `GameSettingsForm`, add « Rôles cachés (Treachery) » and the indented « Jouer avec les pouvoirs » (default on). `CreateGamePage` keeps name + commander only and calls `createGame` with defaults.
- [ ] **Step 2:** `GameLobby`: host sees `GameSettingsForm` bound to `game` (each change calls `updateSettings`); others see a read-only summary. Treachery block: distribution chips for the current player count (mirror of the backend table) or « Il faut au moins 4 joueurs ». `SeatTable` gets `showFirstPlayer` (false in Treachery).
- [ ] **Step 3:** Add i18n keys (FR/EN) for every new label and error code (`treachery_needs_players`, `powers_only`, `treachery_only`, `reclaim_needs_host`, `reclaim_pending`, `reclaim_refused`, `reclaim_expired`).
- [ ] **Step 4:** `npm run build` → success.
- [ ] **Step 5:** Commit `feat: game settings in the lobby (frontend)`.

### Task 7: Identity card catalog with French translation

**Files:**
- Create: `frontend/src/treachery/cards.ts`, `frontend/src/treachery/roles.ts`

**Interfaces:**
- Produces: `interface TreacheryCard { id: number; role: TreacheryRole; rarity: 'U' | 'R' | 'M' | 'S'; anchor: string; artist: string; unveil: string | null; undercover: boolean; en: { name: string; text: string[] }; fr: { name: string; text: string[] } }` · `cardById(id: number): TreacheryCard | undefined` · `roles.ts`: `ROLE_COLOR: Record<TreacheryRole, string>`, `distribution(players: number)`, objective i18n keys `treachery.goal.<role>`.

- [ ] **Step 1:** Generate `cards.ts` from the oracle JSON (ids, role, rarity, anchor, artist, EN name/text split on `|`, `unveil` = the cost after “Unveil” without reminder text, `undercover` flag) with a throwaway script in the scratchpad (not committed).
- [ ] **Step 2:** Write the French `name` and `text` of all 62 cards by hand, using the Global Constraints vocabulary; reminder text in parentheses translated too.
- [ ] **Step 3:** Check: 62 cards, ids 1–62, counts 13/18/18/13, every card has non-empty `fr.name` and `fr.text` (a throwaway node check); `npm run build` → success.
- [ ] **Step 4:** Commit `feat: Treachery identity cards in French and English`.

### Task 8: Phone — peek, reveal, table tags

**Files:**
- Create: `frontend/src/components/IdentityPeek.tsx`, `frontend/src/components/IdentityTag.tsx`
- Modify: `components/GameBoard.tsx`, `components/PlayerTile.tsx`, `pages/GamePage.tsx`, i18n files

**Interfaces:**
- Consumes: `gameHub.myIdentity`, `gameHub.revealIdentity`, `cardById`, `ROLE_COLOR`.
- Produces: `IdentityPeek({ game, identity, busy, onReveal })`, `IdentityTag({ identity })`.

- [ ] **Step 1:** `GamePage` fetches `myIdentity` when the game is `InProgress`/`Finished` with a seat (on load and on status change) and passes it down.
- [ ] **Step 2:** `IdentityPeek`: neutral button « Maintenir pour voir ton identité » (same markup for every role, `data-testid="identity-peek"`); pointer down shows the full-screen card overlay (`data-testid="identity-card"`): role, FR/EN name, objective, unveil cost, text, « Révéler ma carte… » (powers and not revealed) → confirm dialog « Tout le monde verra ta carte. As-tu payé le coût ? »; pointer up / cancel / `visibilitychange` hidden → overlay hidden. Without powers: role + objective only. A small « carte originale (EN) » link opens `https://mtgtreachery.net/rules/oracle/?card=<anchor>` in a new tab, with the artist credited.
- [ ] **Step 3:** `PlayerTile` shows `IdentityTag` (role + card name, role color) for revealed identities, « identité cachée » otherwise (Treachery only).
- [ ] **Step 4:** `npm run build`; e2e script (scratchpad) with 4 players: peek hidden at rest, visible while held, hidden after release and after a `visibilitychange`; the rest-state DOM of the peek button is byte-identical across the 4 phones; reveal flow makes the card appear on the others' tables; network check: no other player's role in any `GameUpdated` frame.
- [ ] **Step 5:** Commit `feat: Treachery identity on the phone`.

### Task 9: Room screen and end of game

**Files:**
- Modify: `components/ScreenBoard.tsx`, `pages/ScreenPage.tsx`, `components/GameBoard.tsx` (finished summary if shown there), i18n files

- [ ] **Step 1:** Tiles: Leader and revealed identities show role + card name (role color); strip « Encore cachés : … » = distribution minus revealed roles.
- [ ] **Step 2:** `Finished` view in Treachery: team headline — « Le Leader et ses Gardiens », « Les Assassins », « {{name}}, le Traître », « Personne ne gagne » — then every player with role + card.
- [ ] **Step 3:** `npm run build`; e2e: screen shows Leader at start, strip counts, a revealed eliminated player, and the end headline after an Assassin win.
- [ ] **Step 4:** Commit `feat: Treachery on the room screen`.

### Task 10: Reclaim UI

**Files:**
- Modify: `components/NameSheet.tsx`, `pages/GamePage.tsx`, `pages/HomePage.tsx`, `components/GameBoard.tsx` (host banner), i18n files

- [ ] **Step 1:** On `reclaim_needs_host`, `NameSheet` calls `api.requestReclaim`, then shows « En attente de l'hôte… »; on each game update where `pendingReclaim` no longer targets that player, call `api.collectReclaim` → seated, or show the refused / expired message.
- [ ] **Step 2:** Host sees a banner « {{name}} veut reprendre sa place » with Autoriser / Refuser (`resolveReclaim`).
- [ ] **Step 3:** `npm run build`; e2e: guest phone closes, a new browser reclaims Bea's seat → waiting; host approves → new browser seated and can peek; old browser gets `invalid_seat`; refuse path shows the message.
- [ ] **Step 4:** Commit `feat: reclaim approval UI`.

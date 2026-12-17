# Planechase Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Option Planechase : plan en cours partagé, dé planaire lancé depuis le tel du joueur actif, résultat animé sur `/ecran`.

**Architecture:** Serveur autoritaire. `GameState.PlanechaseEnabled` (réglage du salon) et `GameState.Planar` (`PlanarState`, créé au `Start`) : pioche mélangée, carte en cours, lancers du tour, dernier lancer. Deux actions hub (`RollPlanarDie`, `Planeswalk`) sur le modèle de `EndTurn`. Le front connaît les cartes (JSON réduit + images dans `public/`), le serveur ne connaît que les ids.

**Tech Stack:** .NET (minimal API + SignalR, xUnit), React + TypeScript + Vite + Tailwind, i18next.

**Spec:** `docs/superpowers/specs/2026-12-15-planechase-design.md`

## Global Constraints

- Dé : 6 faces — 1 Chaos, 1 Planeswalk, 4 vides. Tiré par le serveur.
- Lancer / planeswalk : joueur actif ou hôte seulement (`EnsureTurnActor`, erreur `not_your_turn`).
- Coût affiché du prochain lancer = `RollsThisTurn` (0, 1, 2…), remis à 0 à chaque changement de tour.
- Résultat Planeswalk → plan suivant automatiquement.
- Pioche épuisée → remélange de toutes les cartes sauf la carte en cours.
- Pioche (ordre des cartes à venir) ne quitte jamais le serveur (`Redact`).
- Images : `frontend/public/planechase/<oracle_id>.jpg`, toutes 672×936 (portrait, carte couchée) → affichées tournées.
- Textes FR/EN selon la langue de l'appli.

## Review Focus

- Deux taps rapides sur « Lancer » : chaque lancer est appliqué, `LastRoll.Number` croît ; `/ecran` anime chaque numéro une seule fois (clé = `number`), pas de replay au rechargement de la page.
- Changement de tour : `RollsThisTurn` revient à 0 (test Task 1).
- Pioche épuisée après de nombreux planeswalks : jamais d'exception, la carte en cours ne ressort pas immédiatement (test Task 1).
- Réglage Planechase décoché après coup dans le salon : `Planar` reste `null` au Start (test Task 1).
- Partie sans Planechase : `RollPlanarDie` → `planechase_only` (test Task 1).

---

### Task 1: Domaine Planechase (backend)

**Files:**
- Create: `backend/src/LifeCounterAssist.Api/Domain/Planechase.cs` (types)
- Create: `backend/src/LifeCounterAssist.Api/Domain/PlanarCards.cs` (ids, généré Task 2 — en Task 1, créer avec 3 ids factices puis Task 2 le remplace)
- Create: `backend/src/LifeCounterAssist.Api/Domain/GameRules.Planechase.cs`
- Modify: `Domain/GameState.cs` (2 propriétés), `Domain/Treachery.cs` (`GameSettings` + param `bool Planechase = false`), `Domain/GameRules.cs` (`UpdateSettings`, `Start`), `Domain/GameRules.Turns.cs` (`AdvanceTurn`), `Domain/GameRules.Treachery.cs` (`Redact`), `Hubs/GameHub.cs`
- Test: `backend/src/LifeCounterAssist.Api.Tests/PlanechaseRulesTests.cs`

**Interfaces — Produces:**
```csharp
public enum PlanarDieFace { Blank, Chaos, Planeswalk }
public sealed record PlanarRoll(int Number, PlanarDieFace Face, string PlayerId, DateTimeOffset At);
public sealed class PlanarState {
    public List<string> Library { get; set; } = [];   // top = index 0, server-only
    public required string CurrentCardId { get; set; }
    public int RollsThisTurn { get; set; }
    public PlanarRoll? LastRoll { get; set; }
}
public static class PlanarCards { public static IReadOnlyList<string> Ids { get; } }
// GameState
public bool PlanechaseEnabled { get; set; }
public PlanarState? Planar { get; set; }
// GameRules
public static void RollPlanarDie(GameState state, string actor, DateTimeOffset now, Random random);
public static void Planeswalk(GameState state, string actor, DateTimeOffset now, Random random);
internal static PlanarDieFace FaceOf(int roll); // roll 0..5 : 0 → Chaos, 1 → Planeswalk, sinon Blank
// Hub
Task RollPlanarDie(string gameId, string seatToken); Task Planeswalk(string gameId, string seatToken);
```
Log messages : `"planar_roll"` (target = null), `"planeswalk"`.

- [ ] **Step 1: Tests (xUnit, helpers existants de `TurnRulesTests`)**
  - `Start_WithPlanechase_RevealsFirstPlane` : `Planar.CurrentCardId ∈ PlanarCards.Ids`, `Library.Count == Ids.Count - 1`, ne contient pas la carte en cours.
  - `Start_WithoutPlanechase_HasNoPlanar` (aussi : activé puis désactivé via `UpdateSettings` → `null`).
  - `UpdateSettings_StoresPlanechase`.
  - `FaceOf_MapsSixFaces` : 0→Chaos, 1→Planeswalk, 2..5→Blank.
  - `Roll_IncrementsCountAndNumber` : deux lancers → `RollsThisTurn == 2`, `LastRoll.Number == 2`, `LastRoll.PlayerId == actor`.
  - `Roll_Planeswalk_MovesToNextPlane` : `Random` stub/seed donnant 1 → `CurrentCardId` = ancien `Library[0]`.
  - `Roll_ByNonActivePlayer_Throws` → `ForbiddenException`; hôte autorisé.
  - `Roll_WithoutPlanechase_Throws` → `DomainException("planechase_only")`.
  - `EndTurn_ResetsRollsThisTurn`.
  - `Planeswalk_WhenLibraryEmpty_Reshuffles` : vider `Library`, planeswalk → nouvelle carte ≠ ancienne, `Library.Count == Ids.Count - 2`.
  - `Redact_ClearsLibrary` : `Planar.Library` vide, `CurrentCardId` conservé.
- [ ] **Step 2:** `dotnet test` → FAIL (compilation).
- [ ] **Step 3:** Implémenter. `Start` : `if (state.PlanechaseEnabled) DealPlanes(state, random ?? Random.Shared)` (Fisher-Yates). `AdvanceTurn` : `if (state.Planar is { } p) p.RollsThisTurn = 0;`. Hub sur le modèle de `EndTurn`, `Random.Shared`.
- [ ] **Step 4:** `dotnet test` → tout vert.
- [ ] **Step 5:** commit `feat(api): planechase deck and planar die`.

### Task 2: Données et images

**Files:**
- Create: `frontend/public/planechase/*.jpg` (copie des 257 images de `Planechases/Planechase_images_et_donnees/images/`)
- Create: `frontend/src/planechase/cards.json` : `[{ id, nameEn, nameFr, textEn, textFr, type: "plane"|"phenomenon", subtype }]` (`subtype` = `type_original`)
- Replace: `backend/.../Domain/PlanarCards.cs` : les 257 `oracle_id`
- Script générateur dans le scratchpad (pas commité), Python `-I`.

- [ ] **Step 1:** Générer, vérifier 257 entrées dans les deux fichiers et 257 jpg.
- [ ] **Step 2:** Regarder une image pour fixer le sens de rotation (horaire ou anti-horaire) → noter dans Task 3.
- [ ] **Step 3:** `dotnet test` vert ; commit `feat: planechase card data and images`.

### Task 3: Front

**Files:**
- Modify: `frontend/src/api/types.ts` (`PlanarDieFace`, `PlanarRoll`, `PlanarState`, `GameState.planechaseEnabled`, `GameState.planar?`, `GameSettings.planechase`)
- Modify: `frontend/src/api/hub.ts` (`rollPlanarDie`, `planeswalk`)
- Modify: `frontend/src/components/GameSettingsForm.tsx` (`settingsOf` + case « Planechase »)
- Create: `frontend/src/planechase/cards.ts` (`planarCard(id)`, `cardName(card, lang)`, `cardText(card, lang)`)
- Create: `frontend/src/components/PlaneCard.tsx` (image tournée en paysage ; prop `size`)
- Create: `frontend/src/components/PlanarBar.tsx` (tel : vignette du plan, tap → `Sheet` avec image + nom + texte ; boutons « Lancer le dé (coût N) » et « Planeswalk » si joueur actif ou hôte, avec confirmation légère pour Planeswalk)
- Create: `frontend/src/components/PlanarDieOverlay.tsx` (`/ecran` : quand `lastRoll.number` change après le premier rendu, dé qui roule ~1,5 s puis face en gros ~3 s : « CHAOS ! » / « PLANESWALK » / « Rien »)
- Modify: `frontend/src/pages/GamePage.tsx` (PlanarBar sous `TurnBar` si `game.planar`), `frontend/src/components/ScreenBoard.tsx` (plan en cours en grand + overlay)
- Modify: `frontend/src/i18n/fr.ts`, `en.ts` (clés `planechase.*`, et logs `planar_roll`/`planeswalk` si les logs sont traduits)

- [ ] **Step 1:** Implémenter ; `npm run build` → OK, pas d'erreur TS.
- [ ] **Step 2:** Vérif réelle (Playwright headless, API + Vite locaux) : créer partie, cocher Planechase, 2 joueurs, start ; tel joueur actif voit plan + boutons ; l'autre ne voit pas les boutons ; lancer → `/ecran` montre l'animation puis le résultat ; captures d'écran.
- [ ] **Step 3:** commit `feat(web): planechase on phone and room screen`.

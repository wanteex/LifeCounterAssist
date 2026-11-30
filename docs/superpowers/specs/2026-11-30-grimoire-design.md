# Refonte « Grimoire » et placement à table — design

Maquettes de référence (canvas privé de l'utilisateur) : https://claude.ai/artifact/Gb4UhBTdoDsgZ7ANyHtThP — artboards « B — Grimoire », « Grimoire : poison & commandants », « Grimoire — écran de salle », « Grimoire — accueil », « Grimoire — nouvelle partie », « Grimoire — salon (hôte) », « Grimoire — salon : placer à table ». Les sources `.dc.html` de ces maquettes font foi pour les couleurs, tailles et textes.

## Intention

L'appli « fait IA slop » : palette Tailwind par défaut (ardoise + ambre), police système, cartes arrondies identiques partout, emojis en guise d'icônes. L'utilisateur a choisi parmi trois pistes la direction **Grimoire** : ambiance table de jeu, brun encre, texte crème, chiffres à empattements, accent laiton, filets fins. Elle doit donner une identité propre à l'appli sans perdre la lisibilité de loin sur l'écran de salle.

En même temps, l'hôte gagne une **vue de la table** dans le salon pour placer chaque joueur à sa vraie place et choisir **qui commence** (au toucher ou par tirage au sort).

## Objectifs

- Appliquer le style Grimoire à tous les écrans : accueil, création, salon, jeu (téléphone), fiche d'un autre joueur, feuille de pseudo, `/ecran` (salon, partie, fin), bannières (erreur, reconnexion, compte à rebours de victoire, tour).
- Salon de l'hôte : table vue du dessus, échange de deux places par deux touchers, choix du premier joueur, tirage au sort.
- Écran de jeu : PV en très grand ; poison et dégâts de commandant reçus dans un panneau qui monte du bas, ouvert depuis une ligne résumé sous les PV.
- Garder l'illustration du commandant en fond des tuiles de `/ecran` et de la carte du joueur sur téléphone.

## Non-objectifs

- Aucun changement de règles de jeu en dehors de « qui commence » et de l'échange de places.
- Pas de thème clair, pas de choix de thème par l'utilisateur.
- Pas de nouvelles fonctionnalités de comptage (compteurs perso, monarque, etc.).

## Anti-objectifs

- Perdre en lisibilité sur `/ecran` (PV lisibles à plusieurs mètres).
- Réintroduire des marqueurs d'« IA slop » : dégradés décoratifs, bordure gauche colorée sur des cartes, emojis comme icônes, cartes arrondies génériques partout.
- Casser l'appui long ±, les QR codes, le mode spectateur, le Blitz.
- Contrastes de texte insuffisants (< 4,5:1 pour le texte courant).

## Contraintes

- Frontend React 19 + Vite + Tailwind 4 + i18next (fr/en, clés `fr` = clés `en`). Backend .NET 10 + SignalR, règles pures dans `GameRules`, tests xUnit.
- Cibles tactiles ≥ 44 px. Icônes = SVG en trait, `aria-hidden` quand décoratives, `aria-label` sur les boutons icône seule.
- Seuils de jeu inchangés : poison 10, dégâts de commandant 21.
- L'appli tourne sur un Raspberry Pi derrière Tailscale ; elle est utilisée en salle de réunion.

## Approches considérées

Pour appliquer le style :

- **A. Jetons Tailwind (`@theme`) + reprise des classes des composants** — choisie *(choix de l'assistant)*. On déclare la palette et les polices Grimoire comme couleurs/familles Tailwind (`bg-ink`, `text-parchment`, `border-rule`, `text-brass`, `font-display`…), puis on remplace les classes `slate-*`/`amber-*` composant par composant. Reste dans l'outil déjà utilisé, un seul endroit pour la palette.
- B. Feuille CSS de composants à part (classes sémantiques `.gr-card`, `.gr-btn`) — écartée : double système de style à côté de Tailwind.
- C. Bibliothèque de composants (Radix/shadcn) — écartée : ajoute une dépendance et un look générique, à l'opposé du but.

Pour les polices : **auto-hébergées via `@fontsource`** *(choix de l'assistant)* plutôt que Google Fonts — fonctionne sans dépendre d'un service externe et évite d'envoyer les visites à Google.

## Design

### Palette et typographie (jetons)

| Jeton | Valeur | Usage |
|---|---|---|
| `ink` | `#17130F` | fond général |
| `ink-raised` | `#1F1A14` | encarts (bandeau de tour, panneau, encart QR, champs) |
| `ink-active` | `#241D15` | élément actif/sélectionné |
| `ink-deep` | `#0D0B08` | voile derrière un panneau ouvert |
| `rule` | `#5A4A33` | bordures de boutons et champs |
| `rule-soft` | `#3A3024` | filets, pointillés de liste, bordures d'encart |
| `rule-faint` | `#2A231B` | bordure des éléments désactivés / éliminés |
| `parchment` | `#EFE6D6` | texte principal, chiffres |
| `parchment-2` | `#CDBFA6` | texte secondaire |
| `muted` | `#A8977A` | libellés, métadonnées (min. pour tout texte < 24 px) |
| `faint` | `#7D6E57` | filets décoratifs et titres de séparateur ≥ 12 px en capitales espacées uniquement |
| `brass` | `#D9A441` | accent : bouton principal, joueur actif, sélection, « hôte » |
| `ember` | `#D0573C` | dépassement de temps, action destructrice, seuil atteint |
| `felt` / `felt-rim` / `felt-text` | `#24301F` / `#3A2C1C` / `#B9C4A8` | tapis de la table dans le salon |

- **Fraunces** (empattements, opsz) pour les titres, noms de joueurs et **tous les chiffres** (PV, chrono, compteurs), `font-variant-numeric: tabular-nums`. Graisse 900 pour les PV, 700 pour les titres, 500 pour le chrono.
- **IBM Plex Sans** pour l'interface (boutons, libellés, texte courant).
- Libellés de section : 12 px, capitales, espacement 0,18 em, couleur `muted`, encadrés de filets `rule-soft` (motif « ─── Autour de la table ─── »).
- Rayons : 4 px (boutons, champs), 6 px (encarts) ; boutons ronds pour − / + ; puces de choix en pilule (rayon 22 px). Pas de grandes cartes arrondies.
- Numérotation en **chiffres romains** pour les tours (« Tour III ») et les places (I…VIII), en Fraunces italique `brass`.

### Composants de base (`ui.tsx`)

- Bouton principal : fond `brass`, texte `ink`, 56 px (actions de page) ou 48 px. Secondaire : bordure `rule`, fond transparent. Discret : texte `muted`, sans bordure. Danger : texte/bordure `ember`.
- Champ : fond `ink-raised`, bordure `rule`, valeur en Fraunces 20 px.
- Sélecteur segmenté (PV de départ, temps Blitz) : rangée bordée `rule`, option active fond `brass`.
- Bannières (erreur, reconnexion, compte à rebours) : encart `ink-raised` bordé `rule-soft` ; erreur bordée `ember`.
- Jeu d'icônes SVG maison : épées croisées (combat), chevrons haut/bas/droite, dé (tirage), flèche circulaire (sens du jeu), croix (fermer), goutte/fiole (poison). Remplacent ⚔ ☠ ★ et autres emojis.

### Écrans

- **Accueil** : surtitre « Compteur de vie · Commander », titre « Life Counter *Assist* » (Assist en italique `brass`), bouton principal « Créer une partie », séparateur « Parties en cours », liste en lignes pointillées (nom de la partie en Fraunces, état en italique `muted` : « salon · 3/8 », « tour IV · 4 joueurs », réglages « 40 PV · Blitz 30 s »), boutons Rejoindre / Reprendre ma place / Regarder.
- **Nouvelle partie** : pseudo, commandant (vignette + nom + « ill. artiste » + Changer), PV de départ en segmenté, mode en deux cartes (Normal « chacun son rythme » / Blitz « un chrono par tour »), réglages Blitz en retrait sous un filet vertical (temps de départ, rappel des paliers, case pénalité).
- **Salon** (voir « Placement à table » ci-dessous) : en-tête « Salon » + « n / 8 · PV · mode », table, « Qui commence ? », ordre de jeu, encart QR d'invitation, « Démarrer la partie », « Annuler la partie ».
- **Écran de jeu (téléphone)** :
  - Bandeau de tour en encart : « À toi, Cid » ou « Au tour de X » (Fraunces `brass` quand c'est toi), « Tour III », chrono en Fraunces + barre de temps restant `brass` (Blitz) ; boutons Fin de tour (principal) et Combat (secondaire, icône épées) ; Pause pour l'hôte. Dépassement : chrono et barre en `ember`, encart pulsant.
  - PV : libellé « Points de vie », chiffre Fraunces 900 ≈ 130 px, boutons ronds − / + 68 px (appui long conservé). **L'illustration du commandant du joueur est en fond de ce bloc** (bande pleine largeur sous le bandeau de tour), sous un voile brun dégradé qui garde les PV et les boutons lisibles (≥ 4,5:1), crédit « ill. artiste » en petit italique dans un coin. Sans commandant : fond `ink` simple.
  - Ligne résumé touchable (≥ 44 px, bordée) : « Poison n · Commandants m › » (m = plus haute valeur reçue) → ouvre le **panneau poison & commandants** : panneau du bas sur voile `ink-deep`, poignée, titre « Cid · 37 PV », Fermer ; ligne Poison « / 10 » avec − / + ronds 48 px ; séparateur « Dégâts de commandant reçus » ; une ligne par adversaire (« de Bea », nom de son commandant en italique, « n / 21 ») ; note « Un dégât de commandant retire aussi 1 PV ». Valeur en `brass` à partir de 15 (commandant) / 7 (poison), en `ember` au seuil.
  - Séparateur « Autour de la table », liste des adversaires à partir du voisin suivant : nom Fraunces, « hôte » en italique `brass`, PV Fraunces 700 ; éliminé barré, grisé, mention « Loser » (« a abandonné » pour un abandon). **Hôte seulement** : toucher une ligne ouvre la fiche de ce joueur, même présentation que le panneau **plus une ligne PV avec − / +**, pour corriger ses compteurs. Les autres joueurs ne peuvent pas ouvrir la fiche d'un adversaire.
  - Pied : « J'abandonne » et « Terminer la partie » en boutons discrets.
- **`/ecran`** : en-tête « ─── Tour III · Blitz ─── » ; tuiles disposées comme aujourd'hui (rangée du haut gauche→droite, du bas droite→gauche) ; nom Fraunces 30 px, PV Fraunces 900 ≈ 128 px, ligne d'info (poison, dégâts de commandant) ; **illustration du commandant en fond de tuile** sous un voile brun dégradé assez sombre pour garder les PV lisibles, crédit « ill. artiste » en petit italique dans un coin ; joueur actif : cadre `brass` 3 px + halo léger, chrono et barre de temps sous les PV ; éliminé : tuile `ink` assombrie, illustration en niveaux de gris, nom barré, mention « Loser » (« a abandonné » pour un abandon) ; QR « Scanne pour regarder » dans un emplacement libre ou un coin. Salon de `/ecran` et écran de fin repris dans le même style.

### Placement à table (salon)

- La table est dessinée vue du dessus : rangée de places en haut, tapis `felt` au centre (icône sens du jeu, « Sens du jeu »), rangée en bas. Les places suivent exactement la disposition des tuiles de `/ecran` (`tableLayout` : haut gauche→droite, bas droite→gauche ; ≤ 2 joueurs : une seule rangée). Chaque place : numéro romain + nom ; l'hôte porte la mention « hôte » (plus d'étoile).
- **Hôte** : toucher un joueur le sélectionne (fond `brass`) et affiche les autres places en pointillés `brass` ; toucher une autre place **échange** les deux joueurs ; retoucher le joueur sélectionné annule. Consigne au-dessus de la table : « Touche un joueur, puis la place où il est assis. » / « Bea : touche sa place à la table. »
- **Qui commence ?** : une puce par joueur (choisie = fond `brass`) + bouton « Tirer au sort » (icône dé). La place du premier joueur affiche « · commence ». Ligne « Ordre : Cid → Dan → Eve → An → Bea → … » à partir du premier joueur.
- **Non-hôtes** (et spectateurs) : même table et même ordre, sans interaction ni puces cliquables.
- Les flèches ▲/▼ actuelles disparaissent.

### Serveur

- `GameState.FirstPlayerId : string?` — null = place I.
- `GameRules.SwapSeats(state, actor, playerA, playerB, now)` : hôte uniquement (`host_only`), salon uniquement (`game_already_started`), deux joueurs assis et différents (`player_not_found` / `invalid_move`). Échange leurs positions dans `Players`. Log `seats_swapped`.
- `GameRules.SetFirstPlayer(state, actor, playerId, now)` : hôte, salon, joueur assis. Log `first_player`.
- `GameRules.DrawFirstPlayer(state, actor, now, Random)` : hôte, salon ; choisit au hasard parmi les joueurs assis **côté serveur**, pour que tout le monde voie le même résultat. Log `first_player_drawn`. Le générateur est injectable pour les tests.
- Si le premier joueur quitte le salon : `FirstPlayerId` repasse à null.
- `Start` : le premier tour revient à `FirstPlayerId` (ou à la place I), s'il n'est pas éliminé, sinon au suivant dans l'ordre des places.
- Comptage des tours de table : un nouveau tour commence quand le tour **repasse au premier joueur ou le dépasse** (si celui-ci est éliminé), et non plus quand on repasse la place I. Formellement, avec `rel(i) = (i − indexDuPremier + n) mod n`, `Round++` quand `rel(suivant) ≤ rel(actuel)`.
- **Corrections réservées à l'hôte** : `AdjustLife`, `AdjustPoison` et `ToggleConcede` sur un autre joueur que soi, et `AdjustCommanderDamage` dont la cible n'est pas soi, sont refusés (`host_only`) si l'auteur n'est pas l'hôte. Chacun garde la main sur ses propres compteurs (y compris les dégâts de commandant qu'il reçoit).
- Hub : `SwapSeats(gameId, seatToken, playerA, playerB)`, `SetFirstPlayer(gameId, seatToken, playerId)`, `DrawFirstPlayer(gameId, seatToken)`. `MovePlayer` (hub et règle) est supprimé.

## Décidé par l'utilisateur

- Direction Grimoire (parmi Arène / Grimoire / Mana).
- Poison et dégâts de commandant dans un panneau ouvert depuis l'écran de jeu, avec le seuil « / 21 » (règle officielle, confirmée) et « / 10 ».
- Vue de la table pour l'hôte avec sélection des places.
- Choix de qui commence, au toucher ou par tirage au sort.
- Illustration du commandant conservée en fond sur `/ecran`, et derrière le bloc des PV sur le téléphone.
- Seul l'hôte peut corriger les compteurs d'un autre joueur (anti-bêtises).
- Un joueur éliminé est marqué « Loser ».

## Choix de l'assistant (à corriger si besoin)

- Jetons Tailwind `@theme` + reprise des classes (approche A) ; polices auto-hébergées via `@fontsource` (Fraunces, IBM Plex Sans).
- Échange de deux places (plutôt que glisser-déposer).
- Tirage au sort effectué par le serveur.
- Comptage des tours de table à partir du premier joueur.
- Suppression de `MovePlayer` et des flèches ▲/▼.
- Seuils d'alerte colorés : commandant 15+ en `brass`, 21 en `ember` ; poison 7+ / 10. (Le « 6 » doré de la maquette du panneau n'était qu'une illustration ; ce texte fait foi.)
- Pas de « tombé(e) au tour N » : le serveur ne mémorise pas le tour d'élimination.
- Un abandon reste marqué « a abandonné » (distinct de « Loser »).
- « Loser » en français comme en anglais.
- Les textes des maquettes font foi (fr) ; traduction anglaise équivalente.

## Laissé au builder

- Découpage des composants (ex. `SeatTable`, `CountersSheet`, icônes dans un module dédié) et réutilisation de `Sheet` existant pour le panneau.
- Opacité exacte du voile sur l'illustration (tant que le contraste des PV reste ≥ 4,5:1), animation de pulsation en dépassement.
- Rendu précis de l'écran de fin et du salon sur `/ecran`, dans l'esprit des maquettes.

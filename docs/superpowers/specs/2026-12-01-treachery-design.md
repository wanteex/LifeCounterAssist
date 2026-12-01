# Mode Treachery (rôles cachés) — design

Maquettes : planche Grimoire, section « Treachery — rôles cachés »
(https://claude.ai/artifact/Gb4UhBTdoDsgZ7ANyHtThP).

## Intention

Le groupe joue surtout en chacun pour soi. Treachery (variante fan-made, https://mtgtreachery.net) ajoute des
rôles secrets et des équipes cachées : bluff, trahison, alliances qu'on devine. Une appli distribue les rôles
mieux que des cartes papier (tirage, secret, révélation automatique à la mort, détection de la victoire).
Le tout reste dans l'appli existante (PV, chrono Blitz, écran de salle).

Succès : on crée une partie Treachery, chacun découvre son rôle sur son tel sans que le voisin le voie, la
partie se joue, l'appli annonce l'équipe gagnante et révèle tout.

## Objectifs

- Une option « Rôles cachés (Treachery) », réglée par l'hôte dans le salon, combinable avec Normal et Blitz.
- Tous les réglages de partie (PV, mode, chrono, Treachery) passent de la page de création au salon.
- La reprise de place en cours de partie Treachery passe par une validation de l'hôte.
- Une sous-option « Jouer avec les pouvoirs » :
  - cochée : chaque joueur reçoit une **carte identité** (nom, pouvoir, coût de révélation) de son rôle ;
  - décochée : rôle seul (Leader, Gardien, Assassin, Traître), sans pouvoir ni révélation volontaire.
- Les 62 cartes identité officielles (jeu TRD) avec leur texte **traduit en français** (anglais conservé
  pour la langue EN de l'appli).
- Un **rappel d'objectif** sur la carte du joueur (Assassin : « Éliminer le Leader », etc.).
- Secret réel : aucun tel, spectateur, écran de salle ni hôte ne reçoit un rôle non révélé qui n'est pas le sien.
- Anti « petit malin » à table : le tel posé sur la table ne montre rien du rôle.
- Révélation automatique à l'élimination, détection de l'équipe gagnante, tout révélé en fin de partie.

## Non-objectifs

- L'appli **n'applique pas** les pouvoirs : ils se jouent à la main comme en papier (l'appli montre la carte,
  le joueur paie le coût en jeu puis appuie sur « Révéler »).
- Pas de gestion des cartes qui échangent / volent / copient des identités (réglé à la main à table).
- Pas de marqueurs sur les identités (ex. marqueurs « néant » du Tyran du Néant) : affichés seulement comme
  texte de la carte. *(Les maquettes montrent « 2 marqueurs néant » sur `/ecran` : abandonné, pas de suivi.)*
- Pas d'images de cartes stockées dans l'appli.
- Pas de variante « Backstab Rumble » ni de plus de 8 joueurs.

## Anti-objectifs (échec même si « ça marche »)

- Un rôle caché lisible depuis le navigateur d'un autre joueur (outils de dev, réponse réseau, `/ecran`,
  lien spectateur, API REST `GET /api/games/{id}`).
- Un indice visuel du rôle sur le tel au repos (couleur, longueur de texte, icône différente selon le rôle).
- Une révélation accidentelle (tap par erreur sur « Révéler »).

## Règles retenues (source : Treachery Comprehensive Rules, mtgtreachery.net/rules/cr, 907)

- Joueurs : 4 à 8. Répartition (907.3c), connue de tous :

  | Joueurs | Leader | Gardiens | Assassins | Traîtres |
  |---|---|---|---|---|
  | 4 | 1 | 0 | 2 | 1 |
  | 5 | 1 | 1 | 2 | 1 |
  | 6 | 1 | 1 | 3 | 1 |
  | 7 | 1 | 2 | 3 | 1 |
  | 8 | 1 | 2 | 3 | 2 |

- Le Leader est révélé dès le début et **joue en premier** (907.7). Il remplace le choix / tirage du premier
  joueur du salon ; le placement à table reste celui de l'hôte.
- Équipes : Leader + Gardiens ; Assassins ensemble ; **chaque Traître seul**.
- Victoire (évaluée sur les joueurs non éliminés) :
  - Leader + Gardiens gagnent quand plus aucun Assassin ni Traître n'est en vie (même si le Leader est le seul
    survivant de son équipe ; un Gardien seul ne suffit pas : si le Leader est éliminé, l'équipe a perdu).
  - Assassins gagnent dès que le Leader est éliminé **et** qu'au moins un Assassin est en vie (907.8c).
  - Un Traître gagne s'il est le **dernier joueur en vie** (907.8d).
  - Leader éliminé sans Assassin en vie : la partie continue (Gardiens perdants mais encore en jeu) jusqu'à ce
    qu'un Traître soit seul en vie. S'il ne reste personne pouvant gagner (ex. seulement des Gardiens, ou
    tout le monde éliminé), la partie se termine **sans vainqueur**. *(Cas non tranché par les règles : mon choix.)*
  - Quand une équipe gagne, tous ses membres gagnent, y compris ceux déjà éliminés (907.8e).
- Révélation :
  - à l'élimination (PV ≤ 0, poison ≥ 10, 21 dégâts d'un commandant, abandon) la carte est révélée à tous ;
  - avec pouvoirs, le joueur peut la révéler volontairement (bouton + confirmation). Pas de vérification du
    coût ni de la condition « Infiltré » (Undercover) : c'est au joueur d'être honnête, comme en papier ;
  - une carte révélée **reste révélée**, même si le joueur est « ressuscité » par une correction de PV ;
  - en fin de partie, tout est révélé.

## Contraintes

- Stack existante : ASP.NET Core .NET 10 + SignalR, état en mémoire (`GameService`, `GameRules` pur et testé
  en xUnit), React 19 + Vite + Tailwind 4 (tokens Grimoire), i18n fr/en.
- Aujourd'hui **le même `GameState` complet** est envoyé à tous : groupe SignalR de la partie
  (`Notifier.GameUpdatedAsync`), `Watch`, `WatchScreen`, `GET /api/games/{id}`, réponses de création / join.
  La propriété du siège se prouve par le `seatToken` passé à chaque action.
- `GameService.Clone` passe par la sérialisation JSON : un champ marqué `[JsonIgnore]` serait perdu à chaque
  copie.
- Le texte des cartes vient de `https://mtgtreachery.net/rules/oracle/treachery-cards.json` (62 cartes,
  anglais, champs `id`, `name`, `types.subtype`, `rarity`, `text` avec `|` comme séparateur de paragraphes et
  « Unveil {N} » dans le texte). Pas de licence de réutilisation affichée ; usage privé entre amis, crédit au
  site et aux artistes affiché sur la carte.

## Approches envisagées

1. **Secret côté serveur (retenue).** L'état public ne contient que les identités révélées. Chaque tel obtient
   **sa** carte par un appel authentifié par son `seatToken`. Rien de secret ne transite vers les autres.
2. Tout envoyer et masquer à l'affichage : rapide mais lisible en deux clics dans le navigateur → contraire
   à l'anti-objectif n°1.
3. Faire appliquer les pouvoirs par l'appli : effets de jeu (contrer un sort, prévenir des dégâts…) que
   l'appli ne suit pas → hors de portée.

Traduction : **A (retenue)** fichier de traduction FR des 62 cartes écrit pour l'appli, relu par l'utilisateur ;
B (images françaises officielles du Drive) écartée : stockage d'images, petit texte illisible sur tel.

## Design décidé

### Données

- **Catalogue des cartes** (`id`, rôle, rareté, coût de révélation extrait du texte, présence d'Infiltré,
  nom/texte EN, nom/texte FR, artiste) embarqué dans le code. Le serveur n'a besoin que de `id` + rôle pour
  le tirage ; le front affiche les textes selon la langue.
- Rappels d'objectif (i18n) :
  - Leader : « Survivre et éliminer tous les Assassins et Traîtres. »
  - Gardien : « Protéger le Leader : gagnez avec lui. »
  - Assassin : « Éliminer le Leader. »
  - Traître : « Être le dernier en vie. »
- Noms de cartes traduits en français (ex. The Sorceress → La Sorcière), nom anglais en petit dessous.
  Vocabulaire Magic français officiel (contrecarrer, exiler, éphémère, rituel, marqueur…).
  Mots-clés Treachery : Unveil → « Révélation {N} » / « révéler », Undercover → « Infiltré ».

### Réglages de partie déplacés dans le salon (demande ajoutée)

Aujourd'hui la page « Nouvelle partie » fixe PV de départ, mode (Normal/Blitz), temps du premier tour Blitz et
pénalité, sans retour possible. Désormais :

- **Création** : seulement le pseudo (et le commandant, comme aujourd'hui) → crée la partie avec les réglages
  par défaut (40 PV, Normal, Treachery désactivé) et ouvre le salon.
- **Salon, hôte** : un bloc « Réglages » modifiable jusqu'au lancement : PV de départ, mode Normal/Blitz,
  temps du premier tour et pénalité (si Blitz), « Rôles cachés (Treachery) » et, si coché, « Jouer avec les
  pouvoirs » (coché par défaut). Chaque changement est diffusé en direct à tous.
- **Salon, autres joueurs** : les réglages en lecture seule (comme aujourd'hui la ligne « 6/8 · 40 PV · Normal »).
- Serveur : une action hôte + salon uniquement (ex. `UpdateSettings`), validée comme la création actuelle
  (mêmes bornes de PV et de chrono). Refusée hors salon ou par un non-hôte (`host_only`).
- Les PV de départ s'appliquent au lancement (les joueurs déjà assis prennent la valeur choisie).

### Salon en mode Treachery

- Bloc « Treachery · avec/sans pouvoirs » avec la répartition pour le nombre actuel de joueurs (mise à jour en
  direct) ; sous 4 joueurs : « Il faut au moins 4 joueurs ». Les puces « Qui commence » et « Tirer au sort »
  sont masquées (le Leader commence).
- Démarrer : refusé sous 4 joueurs (code d'erreur dédié, message FR/EN).

### Tirage (au démarrage, serveur)

- Rôles mélangés selon la table, attribués au hasard aux joueurs.
- Avec pouvoirs : pour chaque joueur, une carte au hasard parmi celles de son rôle, sans doublon.
- Le Leader devient le premier joueur (le suivi des tours démarre sur lui).
- Les identités vivent côté serveur dans une structure **jamais sérialisée** vers les clients.

### Ce que reçoit qui

- **État public** (tout le monde, `/ecran`, spectateurs, REST) : options Treachery, répartition, et pour chaque
  joueur dont l'identité est révélée (Leader, révélés, éliminés, tous en fin de partie) : rôle + carte.
  Rien sur les autres.
- **Ma carte** : nouvelle méthode du hub (ex. `MyIdentity(gameId, seatToken)`) qui renvoie rôle + carte du
  siège. Le tel l'appelle quand la partie démarre et au rechargement. L'identité ne change pas pendant la
  partie (pas d'échange), un seul appel suffit.
- **Révéler** : méthode du hub (ex. `RevealIdentity(gameId, seatToken)`) ; avec pouvoirs uniquement.
- **Fin** : l'état public porte l'équipe gagnante (Leader, Assassins, Traître précis, ou aucune) et la liste
  des gagnants.

### Tel du joueur

- Sous la barre de tour, un bandeau **neutre** « Maintenir pour voir ton identité », identique pour tous les
  rôles (même texte, même taille, même couleur). Le Leader, déjà public, voit le même bandeau.
- **Appui maintenu** → la carte s'affiche en plein écran par-dessus : rôle, nom FR (+ nom EN), objectif,
  coût de révélation, texte du pouvoir, puis « Révéler ma carte… » (si pouvoirs et pas encore révélée).
  Elle disparaît dès qu'on lâche, et aussi quand l'appli passe en arrière-plan. Sans pouvoirs : rôle + objectif.
- « Révéler ma carte… » → confirmation (« Tout le monde verra ta carte. As-tu payé le coût ? »).
- Couleurs par rôle **uniquement** sur les cartes révélées : Leader doré, Gardien vert-de-gris, Assassin
  ember, Traître violet.
- Liste « Autour de la table » : sous chaque nom, rôle + carte si révélé, sinon « identité cachée ».
- Lien « carte originale (EN) » optionnel vers la page de la carte sur mtgtreachery.net.

### Écran de salle `/ecran`

- Tuile du Leader marquée (rôle + nom de carte). Tuiles des joueurs révélés : rôle + carte.
- Bandeau « Encore cachés : 1 Gardien · 3 Assassins · 1 Traître » (répartition moins les révélés).
- Fin de partie : nom de l'équipe gagnante en grand (« Les Assassins », « Le Leader et ses Gardiens »,
  « Eli, le Traître », « Personne ne gagne »), puis tous les joueurs avec rôle et carte.
- Le jugement Blitz (chat) continue de fonctionner tel quel.

### Reprise de place validée par l'hôte (Treachery en cours)

Aujourd'hui « Reprendre ma place » (accueil, mode spectateur) rend un siège à quiconque tape le même pseudo,
avec un nouveau jeton qui invalide l'ancien. En Treachery cela permettrait de lire la carte d'un autre.

- Partie Treachery **en cours** : une demande de reprise ne donne pas le siège tout de suite. Le demandeur voit
  « En attente de l'hôte… » ; le tel de l'hôte affiche « Bea veut reprendre sa place : Autoriser / Refuser ».
- Autoriser → le demandeur reçoit le siège (nouveau jeton, ancien invalidé) et peut voir sa carte.
  Refuser → le demandeur reste spectateur avec un message.
- La demande expire si l'hôte ne répond pas (ex. 2 min) ; une nouvelle demande remplace l'ancienne.
- L'hôte qui reprend **sa propre** place : pas de validation possible par lui-même → autorisée sans
  validation. *(Mon choix ; l'hôte est la personne de confiance de la partie.)*
- Salon (avant lancement) et parties non-Treachery : comportement actuel inchangé.

### Fin de partie

- La détection remplace la règle « dernier en vie » en mode Treachery et passe par le compte à rebours de fin
  existant (annulable, pour corriger une erreur de PV).
- « Terminer la partie » reste réservé à l'hôte ; en Treachery il termine **sans vainqueur** et révèle toutes
  les cartes. *(Mon choix.)*

## Laissé au constructeur

- Format exact du catalogue (JSON embarqué, classe C#, fichier TS partagé), extraction du coût depuis le texte.
- Forme exacte des DTO et nom des méthodes du hub, tant que le secret est garanti par construction et testé
  (un test qui sérialise l'état public et vérifie l'absence d'identités cachées).
- Gestion du `Clone` (identités stockées hors de `GameState`, ou copiées explicitement).
- Mise en page fine, en suivant les maquettes et les tokens Grimoire.
- Écriture des 62 traductions (relecture par l'utilisateur avant fusion).

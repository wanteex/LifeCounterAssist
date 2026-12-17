# Planechase — design (court)

## Intention

Jouer en Planechase à table (premier usage : 15/12 midi). Le deck de plans est partagé ; l'appli montre le plan
en cours, le joueur actif lance le dé planaire depuis son tel, et `/ecran` montre le dé rouler et le résultat
(effet ou non) pour toute la table.

## Objectifs

- Case « Planechase » dans les réglages du salon, combinable avec Normal / Blitz / Treachery.
- Deck : les 257 cartes de l'export Scryfall (226 plans + 31 phénomènes), mélangé par le serveur au lancement ;
  la première carte est révélée d'office.
- Dé planaire (6 faces : 1 Chaos, 1 Planeswalk, 4 vides) tiré **par le serveur**. Bouton « Lancer le dé »
  sur le tel du joueur actif et de l'hôte (secours).
- Compteur de lancers du tour : coût du prochain lancer affiché (0, 1, 2…), remis à 0 au changement de tour.
  Pas de vérification du mana.
- Résultat Planeswalk → plan suivant automatiquement. Chaos → affiché seulement.
- Bouton « Planeswalk » manuel (joueur actif + hôte) pour phénomènes et effets de cartes.
- `/ecran` : plan en cours en grand ; à chaque lancer, animation du dé (~1,5 s) puis résultat en gros
  (CHAOS ! / PLANESWALK / Rien).
- Tel : vignette du plan en cours, tap = carte agrandie + texte (FR, ou EN selon la langue de l'appli).

## Non-objectifs

- Aucune règle de carte appliquée par l'appli.
- Pas de choix / filtrage des cartes du deck, pas d'historique des plans visités.

## Approches

- **Retenue — serveur autoritaire** : deck et dé dans `GameState`, mutations via le hub, diffusion SignalR
  comme le reste (même modèle que Blitz / Treachery).
- Écartée — dé tiré côté client puis envoyé : appareils en désaccord possible, triche facile.

## Décisions

- Images stockées dans l'appli (`frontend/public/planechase/<oracle_id>.jpg`, ~30 Mo), données réduites
  (id, noms, textes, type) dans le front. Le serveur ne connaît que la liste des ids (ordre du deck).
- Les images Scryfall de plans sont en portrait avec le texte tourné : affichage tourné à l'horizontale.
- Le dernier lancer (face, numéro de lancer) est dans l'état pour que `/ecran` anime chaque nouveau lancer
  exactement une fois.
- Deck épuisé : remélange de toutes les cartes sauf le plan en cours.

## Laissé au builder

- Forme exacte de l'animation, mise en page des vignettes.

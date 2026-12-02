# Alerte de fin de tour (Blitz) — design court

Maquette validée : https://claude.ai/artifact/QYhz7QTCipaxUiNPCyuxT7

## Intention
Aujourd'hui rien ne prévient avant 0 (bip + rouge quand c'est déjà trop tard). Prévenir le joueur actif avant
la fin de son temps, par la lumière et le son, pour qu'il se dépêche.

## Paliers (Blitz uniquement, chrono en marche)
- **Normal** : rien ne change.
- **Alerte** : à partir de `min(20, max(5, round(limite / 3)))` secondes restantes. Bord de l'écran qui respire
  en doré, chrono doré, bandeau « Presse-toi ». Son « ding-dong » doux une fois, vibration courte (Android).
- **Compte final** : 5 dernières secondes. Bord de l'écran qui bat en rouge chaque seconde, chrono rouge gras,
  bandeau « Dernières secondes · N ». Tic par seconde de plus en plus aigu, vibration à chaque seconde.
- **0** : affichage actuel (« TEMPS ÉCOULÉ ! », jugement du chat sur `/ecran`) ; buzzer de trois notes
  descendantes au lieu du bip actuel.
- Pause / combat (chrono figé) : plus de battement ni de son ; l'état « dépassé » reste affiché comme aujourd'hui.

## Qui
- **Tel du joueur actif** : lumière + son + vibration. Bouton 🔈/🔇 dans la barre du tour, mémorisé par tel.
- **Tels des autres** : inchangés.
- **`/ecran`** : la tuile du joueur actif suit les couleurs des paliers, et **l'écran sonne aussi** (demande
  utilisateur). Le navigateur bloque le son tant que personne n'a touché la page : bouton « 🔈 Activer le son »
  affiché en coin tant que le son n'est pas débloqué.

## Approches
1. Calcul du palier côté appareil à partir du chrono local déjà synchronisé (retenue) : aucun changement
   serveur, chaque écran calcule le même palier.
2. Palier poussé par le serveur : inutile, le chrono local est déjà corrigé par l'heure serveur.

## Plan (petit changement, exécuté directement)
1. `frontend/src/turnAlert.ts` : `hurryStage(clock, limitSeconds)` pur + sons Web Audio (ding-dong, tic, buzzer)
   avec un contexte audio partagé débloqué au premier appui, réglage son mémorisé.
2. Hook `useHurry(stage, secondsLeft, enabled)` qui joue sons et vibrations aux changements de palier / seconde.
3. `TurnBar` (tel actif) : visuels par palier, vignette plein écran, bouton son ; remplace le bip actuel.
4. `ScreenBoard` / `ScreenPage` : tuile active par palier, sons sur `/ecran`, bouton « Activer le son ».
5. Vérification Playwright : Blitz 30 s, palier attendu au bon moment sur le tel actif et `/ecran`,
   nombre de sons joués (actif > 0, autres = 0, écran > 0 après déblocage), pause qui coupe tout.

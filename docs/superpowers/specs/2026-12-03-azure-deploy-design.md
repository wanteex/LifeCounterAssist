# Déploiement Azure (Container Apps) — design court

## Intention
Quitter le Raspberry Pi pour une vraie infra Azure, sur l'abonnement **Visual Studio Enterprise – MPN** (crédit ~130 €/mois,
annuaire **BikiniBottom**). Si le crédit est épuisé, Azure coupe tout jusqu'au mois suivant : **le coût est la contrainte n°1**.

## Objectifs / non-objectifs
- Objectif : l'appli (API + SignalR + front, une seule image) tourne sur Azure Container Apps, déployée depuis GitHub,
  pour **~3 à 8 €/mois**.
- Non-objectif : domaine perso (adresse Azure par défaut `*.azurecontainerapps.io`, choix utilisateur), base de données,
  plusieurs instances, conservation des parties au redémarrage.
- Anti-objectif : toute ressource sur un autre abonnement / annuaire (le poste a aussi des abonnements pro) ; tout secret,
  identifiant d'abonnement ou email dans le repo (repo public).

## Approches considérées
1. **ACA consommation, 1 instance fixe (retenue)** : ~3-8 €/mois, image Docker existante, HTTPS et WebSocket gérés.
2. AKS : ~60-80 €/mois (nœud + load balancer + disque) pour une seule appli, et un cluster à maintenir. Écarté.
3. App Service B1 : ~13 €/mois, marche aussi, mais plus cher qu'ACA et sortirait du Bicep existant. Écarté.
4. Tailscale dans le conteneur pour garder l'adresse `ts.net` : possible mais fragile (clé, nom repris à chaque
   déploiement). Écarté par l'utilisateur au profit de l'adresse Azure par défaut.

## Ce qui existe
`infra/bicep/` (premier commit) : Log Analytics, ACR, identité AcrPull, environnement ACA + appli 1 réplique, sonde `/health`.

## Design
### Infra (`infra/bicep/`)
- **Retirer ACR et l'identité AcrPull** : l'image GHCR `ghcr.io/wanteex/lifecounterassist` est publique, tirée sans
  identifiants (vérifié).
- **Appli : 0,25 vCPU / 0,5 Gi**, min = max = 1 réplique (état en mémoire), mode révision unique.
- **Log Analytics : plafond 0,1 Go/jour**, rétention 30 jours.
- Paramètre `image` (référence complète) au lieu de `imageTag` + ACR.
- **Deux niveaux de déploiement** :
  - **Bootstrap** (lancé une fois par l'utilisateur, droits Owner) : groupe de ressources `rg-lca-prod-001` (France
    Central), identité de déploiement avec **credential fédéré GitHub** (OIDC, aucun secret, pas d'app Entra) et rôle
    **Contributor limité au groupe de ressources**, **budget mensuel 130 €** sur l'abonnement avec alertes email à 20,
    50 et 100 € (email passé en paramètre, jamais commité).
  - **App** (lancé par la CI, droits Contributor sur le RG) : Log Analytics, environnement, Container App.

### CI (`.github/workflows/deploy-azure.yml`)
- Manuel (`workflow_dispatch`) comme le Pi : un déploiement coupe les parties en cours.
- Build **amd64**, push GHCR avec un tag propre (`sha-amd64`) pour ne pas écraser les tags ARM du Pi.
- Connexion Azure par OIDC (secrets GitHub `AZURE_CLIENT_ID`, `AZURE_TENANT_ID`, `AZURE_SUBSCRIPTION_ID`, environnement
  GitHub `azure`), puis `az deployment group create` du Bicep app avec l'image, puis contrôle `GET /health` sur l'URL.

### Garde-fous
- Toute commande `az` locale passe `--subscription` explicitement ; l'abonnement par défaut du poste n'est jamais changé.
- Nom de l'abonnement affiché avant chaque création ; rien créé sans feu vert de l'utilisateur.
- Le Raspberry reste en place (workflow inchangé) jusqu'à validation d'Azure.

## Laissé au builder
Noms exacts des ressources (convention CAF du `types.bicep` existant), versions d'API, détail du README.

# Azure Container Apps Deployment Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Deploy the single LifeCounterAssist container to Azure Container Apps on the MPN subscription for ~3-8 €/month, from a manual GitHub workflow.

**Architecture:** Two Bicep entry points: `bootstrap.bicep` (subscription scope, run once by the owner: resource group, OIDC deploy identity scoped to the RG, budget) and `main.bicep` (RG scope, run by CI: Log Analytics, ACA environment, app pulling the public GHCR image). A new `deploy-azure.yml` builds amd64, pushes GHCR, logs in with OIDC, deploys `main.bicep`, checks `/health`.

**Tech Stack:** Bicep (az CLI 2.71), GitHub Actions (`azure/login@v2`, docker buildx), GHCR.

**Spec:** `docs/superpowers/specs/2026-12-03-azure-deploy-design.md`

## Global Constraints
- Target subscription: **Visual Studio Enterprise – MPN**, tenant **BikiniBottom** (`BikiniBottomglr.onmicrosoft.com`). Every local `az` call passes `--subscription <MPN id>`; never `az account set`.
- Repo is public: no subscription id, tenant id, client id or email in committed files. CI reads `AZURE_CLIENT_ID`, `AZURE_TENANT_ID`, `AZURE_SUBSCRIPTION_ID` from GitHub environment `azure` secrets; budget email is a deploy-time parameter.
- App: 0.25 vCPU / 0.5Gi, minReplicas = maxReplicas = 1, single revision mode, port 8080, probes on `/health`.
- Log Analytics: `dailyQuotaGb` 0.1, retention 30 days.
- Budget: 130 monthly, notifications at actual 20, 50, 100 (amounts, expressed as % thresholds of 130).
- Resource group `rg-lca-prod-001`, region `francecentral`. Names follow `types.bicep` helpers.
- Image: `ghcr.io/wanteex/lifecounterassist:<sha>-amd64` (never overwrite the Pi's `:latest` / `:<sha>` ARM tags).
- No Azure resource is created without the user's explicit go at that step.

## Review Focus
1. Federated credential subject must match exactly what GitHub sends for a job using `environment: azure` (`repo:wanteex/LifeCounterAssist:environment:azure`, case-sensitive) — otherwise login fails.
2. Budget resource may be unsupported on the MPN offer → bootstrap must still succeed (budget toggle `deployBudget` bool).
3. Workflow redeploying `main.bicep` must be idempotent (second run with same image = no-op success).
4. Pi workflow untouched and its tags not overwritten.
5. Health check must fail the job if the new revision never becomes healthy.

---

### Task 1: Slim `main.bicep` (drop ACR/identity, size, log cap)

**Files:** Modify `infra/bicep/main.bicep`, `main.bicepparam`, `modules/container-apps.bicep`, `modules/monitoring.bicep`; delete `modules/registry.bicep`, `modules/identity.bicep`.

**Interfaces:** Produces `main.bicep` params `common DeploymentConfig`, `image string` (required, full ref), `logRetentionInDays int = 30`, `logDailyQuotaGb string = '0.1'`; output `appUrl string`.

- [ ] Step 1: `az bicep build --file infra/bicep/main.bicep --stdout > /dev/null` on current code — baseline compiles.
- [ ] Step 2: Apply changes: remove registry/identity modules, `isAppDeployed`, `imageTag`; container-apps module loses identity/registry params, cpu `0.25`, memory `0.5Gi`; monitoring adds `workspaceCapping.dailyQuotaGb`. `main.bicepparam` sets `image = readEnvironmentVariable('LCA_IMAGE', 'ghcr.io/wanteex/lifecounterassist:latest')`.
- [ ] Step 3: `az bicep build` + `az bicep lint` on main → Expected: no errors, no warnings.
- [ ] Step 4: Commit `infra: slim Azure app stack for the MPN budget`.

### Task 2: `bootstrap.bicep` (RG, deploy identity, budget)

**Files:** Create `infra/bicep/bootstrap.bicep`, `bootstrap.bicepparam`, `modules/deploy-identity.bicep`.

**Interfaces:** Consumes `types.bicep`. Params: `common DeploymentConfig`, `githubRepository string = 'wanteex/LifeCounterAssist'`, `githubEnvironment string = 'azure'`, `deployBudget bool = true`, `budgetAmount int = 130`, `budgetAlertAmounts int[] = [20, 50, 100]`, `budgetEmail string` (no default), `budgetStartDate string` (first of current month). Outputs: `resourceGroupName`, `deployClientId`, `tenantId`.

- [ ] Step 1: Write bootstrap (`targetScope = 'subscription'`): RG `rg-lca-prod-001`; module in RG creating UAMI `id-lca-deploy-prod-001` + `federatedIdentityCredentials` (issuer `https://token.actions.githubusercontent.com`, subject `repo:${githubRepository}:environment:${githubEnvironment}`, audience `api://AzureADTokenExchange`) + Contributor role assignment scoped to the RG; `Microsoft.Consumption/budgets` at subscription scope when `deployBudget`, one `Actual` notification per alert amount with threshold `amount * 100 / budgetAmount`.
- [ ] Step 2: `az bicep build` + lint on bootstrap → no errors.
- [ ] Step 3: Read-only check against MPN: `az deployment sub what-if --subscription <MPN> -l francecentral -f infra/bicep/bootstrap.bicepparam -p budgetEmail=... ` → Expected: plan lists RG, identity, FIC, role assignment, budget as Create; nothing else. If budget unsupported on offer, rerun with `deployBudget=false` and ledger a ruling.
- [ ] Step 4: Commit `infra: bootstrap template for the Azure deploy identity and budget`.

### Task 3: `deploy-azure.yml`

**Files:** Create `.github/workflows/deploy-azure.yml`.

**Interfaces:** Consumes `main.bicepparam` env var `LCA_IMAGE`; secrets from environment `azure`.

- [ ] Step 1: Workflow: `workflow_dispatch`; concurrency `deploy-azure`; permissions `contents: read, packages: write, id-token: write`; job `build` on `ubuntu-latest` pushes `linux/amd64` with tag `${sha}-amd64` (gha cache scope `amd64`); job `deploy` with `environment: azure`: checkout, `azure/login@v2` (client/tenant/subscription ids), `az deployment group create -g rg-lca-prod-001 -f infra/bicep/main.bicepparam` with `LCA_IMAGE` set, read `appUrl` output, curl `$appUrl/health` up to 30×5 s, fail otherwise; print the URL in the job summary.
- [ ] Step 2: Validate YAML: `python -c "import yaml,sys;yaml.safe_load(open(sys.argv[1]))" .github/workflows/deploy-azure.yml` → no error; actionlint if available.
- [ ] Step 3: Commit `ci: manual deploy to Azure Container Apps`.

### Task 4: README + one-time setup (with user)

**Files:** Modify `README.md` (Azure section: bootstrap command, GitHub environment + 3 secrets, run workflow, cost note).

- [ ] Step 1: Write README section, commit `docs: Azure deployment guide`.
- [ ] Step 2 (**user go required**): run bootstrap `az deployment sub create --subscription <MPN> ...`; show subscription name first.
- [ ] Step 3 (**user go required**): `gh` create environment `azure` + 3 secrets from bootstrap outputs.
- [ ] Step 4 (**user go required**): push branch, open PR, merge, run `deploy-azure.yml`; Expected: job green, `/health` 200, app usable on phone + `/ecran` (Playwright smoke against the Azure URL).

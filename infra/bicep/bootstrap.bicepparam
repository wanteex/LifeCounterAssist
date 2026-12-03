using 'bootstrap.bicep'

param common = {
  resourcePrefix: 'lca'
  environment: 'prod'
  instance: '001'
  location: 'francecentral'
}

// Never commit the email: set LCA_BUDGET_EMAIL before running the bootstrap.
param budgetEmail = readEnvironmentVariable('LCA_BUDGET_EMAIL', '')

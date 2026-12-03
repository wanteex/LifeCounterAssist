metadata name = 'Life Counter Assist bootstrap'
metadata description = 'One-time setup, run by the subscription owner: the resource group, the GitHub deploy identity (Contributor on that group only) and a monthly budget with email alerts.'

targetScope = 'subscription'

import { DeploymentConfig, resourceName } from 'types.bicep'

/* Common parameters */

@description('Common deployment configuration.')
param common DeploymentConfig

@description('Resource tags.')
param tags object = {
  application: 'life-counter-assist'
  environment: common.environment
}

/* GitHub parameters */

@description('GitHub repository allowed to deploy, as GitHub writes it in the OIDC subject: owner@ownerId/name@repoId (immutable ids, public).')
param githubRepository string = 'wanteex@38938399/LifeCounterAssist@1472853588'

@description('GitHub environment the deploy job runs in.')
param githubEnvironment string = 'azure'

/* Budget parameters */

@description('Create the monthly budget (turn off if the subscription offer does not support budgets).')
param deployBudget bool = true

@description('Monthly budget, in the billing currency.')
param budgetAmount int = 130

@description('Spend amounts that send an alert email.')
param budgetAlertAmounts int[] = [20, 50, 100]

@description('Email receiving the budget alerts. Passed at deploy time, never committed.')
param budgetEmail string

@description('First day of the budget, defaults to the first day of the current month.')
param budgetStartDate string = '${utcNow('yyyy-MM')}-01'

/* Resources */

resource group 'Microsoft.Resources/resourceGroups@2024-03-01' = {
  name: resourceName('rg', common, '')
  location: common.location
  tags: tags
}

module deployIdentity 'modules/deploy-identity.bicep' = {
  scope: group
  params: {
    location: common.location
    identityName: resourceName('id', common, 'deploy')
    githubRepository: githubRepository
    githubEnvironment: githubEnvironment
    tags: tags
  }
}

resource budget 'Microsoft.Consumption/budgets@2023-11-01' = if (deployBudget) {
  name: 'budget-${common.resourcePrefix}-monthly'
  properties: {
    category: 'Cost'
    amount: budgetAmount
    timeGrain: 'Monthly'
    timePeriod: {
      startDate: budgetStartDate
    }
    notifications: toObject(
      budgetAlertAmounts,
      amount => 'actual-${amount}',
      amount => {
        enabled: true
        operator: 'GreaterThanOrEqualTo'
        threshold: amount * 100 / budgetAmount
        thresholdType: 'Actual'
        contactEmails: [
          budgetEmail
        ]
      }
    )
  }
}

/* Outputs */

@description('Resource group the app deploys into.')
output resourceGroupName string = group.name

@description('Client id for the AZURE_CLIENT_ID GitHub secret.')
output deployClientId string = deployIdentity.outputs.clientId

@description('Tenant id for the AZURE_TENANT_ID GitHub secret.')
output tenantId string = tenant().tenantId

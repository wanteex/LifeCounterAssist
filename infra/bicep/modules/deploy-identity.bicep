metadata name = 'Deploy Identity'
metadata description = 'Deploys the managed identity GitHub Actions logs in with (OIDC federated credential, no secret) and grants it Contributor on this resource group only.'

/* Parameters */

@description('Azure region for the identity.')
param location string

@description('Managed identity name.')
param identityName string

@description('GitHub repository allowed to log in, as it appears in the OIDC subject (owner@ownerId/name@repoId).')
param githubRepository string

@description('GitHub environment the deploy job runs in.')
param githubEnvironment string

@description('Resource tags.')
param tags object

/* Variables */

var contributorRoleId string = 'b24988ac-6180-42a0-ab88-20f7382dd24c'

/* Resources */

resource identity 'Microsoft.ManagedIdentity/userAssignedIdentities@2023-01-31' = {
  name: identityName
  location: location
  tags: tags
}

resource github 'Microsoft.ManagedIdentity/userAssignedIdentities/federatedIdentityCredentials@2023-01-31' = {
  parent: identity
  name: 'github-${githubEnvironment}'
  properties: {
    issuer: 'https://token.actions.githubusercontent.com'
    // Only jobs of this repository running in this GitHub environment get a token.
    subject: 'repo:${githubRepository}:environment:${githubEnvironment}'
    audiences: [
      'api://AzureADTokenExchange'
    ]
  }
}

resource contributor 'Microsoft.Authorization/roleAssignments@2022-04-01' = {
  name: guid(resourceGroup().id, identity.id, contributorRoleId)
  properties: {
    principalId: identity.properties.principalId
    principalType: 'ServicePrincipal'
    roleDefinitionId: subscriptionResourceId('Microsoft.Authorization/roleDefinitions', contributorRoleId)
  }
}

/* Outputs */

@description('Client id to store in the AZURE_CLIENT_ID GitHub secret.')
output clientId string = identity.properties.clientId

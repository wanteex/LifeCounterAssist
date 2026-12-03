metadata name = 'Container Apps'
metadata description = 'Deploys the Container Apps environment and the single app serving the API, SignalR hub and front (one replica, WebSocket-capable ingress, public image pulled anonymously).'

/* Parameters */

@description('Azure region for the environment and app.')
param location string

@description('Resource tags.')
param tags object

/* Monitoring parameters */

@description('Name of the existing Log Analytics workspace.')
param workspaceName string

/* Compute parameters */

@description('Container Apps environment name.')
param environmentName string

@description('Container app name.')
param appName string

@description('Full image reference of a public image, for example ghcr.io/wanteex/lifecounterassist:<sha>-amd64.')
param image string

/* Resources */

resource workspace 'Microsoft.OperationalInsights/workspaces@2023-09-01' existing = {
  name: workspaceName
}

resource environment 'Microsoft.App/managedEnvironments@2024-03-01' = {
  name: environmentName
  location: location
  tags: tags
  properties: {
    appLogsConfiguration: {
      destination: 'log-analytics'
      logAnalyticsConfiguration: {
        customerId: workspace.properties.customerId
        sharedKey: workspace.listKeys().primarySharedKey
      }
    }
    workloadProfiles: [
      {
        name: 'Consumption'
        workloadProfileType: 'Consumption'
      }
    ]
  }
}

resource app 'Microsoft.App/containerApps@2024-03-01' = {
  name: appName
  location: location
  tags: tags
  properties: {
    environmentId: environment.id
    workloadProfileName: 'Consumption'
    configuration: {
      activeRevisionsMode: 'Single'
      ingress: {
        external: true
        targetPort: 8080
        transport: 'auto'
        allowInsecure: false
      }
    }
    template: {
      containers: [
        {
          name: 'app'
          image: image
          resources: {
            // Smallest Consumption size: plenty for one table of 8 players, and half the cost.
            cpu: json('0.25')
            memory: '0.5Gi'
          }
          env: [
            { name: 'ASPNETCORE_ENVIRONMENT', value: 'Production' }
          ]
          probes: [
            {
              type: 'Liveness'
              httpGet: {
                path: '/health'
                port: 8080
              }
              initialDelaySeconds: 10
              periodSeconds: 30
            }
            {
              type: 'Readiness'
              httpGet: {
                path: '/health'
                port: 8080
              }
              periodSeconds: 10
            }
          ]
        }
      ]
      // Game state is held in memory: exactly one replica, never scaled to zero.
      scale: {
        minReplicas: 1
        maxReplicas: 1
      }
    }
  }
}

/* Outputs */

@description('Public URL of the app.')
output appUrl string = 'https://${app.properties.configuration.ingress.fqdn}'

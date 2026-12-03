metadata name = 'Life Counter Assist'
metadata description = 'Deploys Life Counter Assist in its resource group: a capped Log Analytics workspace, the Container Apps environment and the single Container App (API and front) pulling the public GHCR image. Run by the deploy workflow; bootstrap.bicep creates the resource group first.'

import { DeploymentConfig, resourceName } from 'types.bicep'

/* Common parameters */

@description('Common deployment configuration.')
param common DeploymentConfig

@description('Resource tags.')
param tags object = {
  application: 'life-counter-assist'
  environment: common.environment
}

/* Monitoring parameters */

@description('Log retention in days.')
@minValue(30)
@maxValue(730)
param logRetentionInDays int = 30

@description('Daily Log Analytics ingestion cap in GB, keeps log costs near zero.')
param logDailyQuotaGb string = '0.1'

/* Compute parameters */

@description('Full image reference, for example ghcr.io/wanteex/lifecounterassist:<sha>-amd64.')
param image string

/* Modules */

module monitoring 'modules/monitoring.bicep' = {
  params: {
    location: common.location
    workspaceName: resourceName('log', common, '')
    retentionInDays: logRetentionInDays
    dailyQuotaGb: logDailyQuotaGb
    tags: tags
  }
}

module app 'modules/container-apps.bicep' = {
  params: {
    location: common.location
    tags: tags
    workspaceName: monitoring.outputs.workspaceName
    environmentName: resourceName('cae', common, '')
    appName: resourceName('ca', common, 'app')
    image: image
  }
}

/* Outputs */

@description('Public URL of the app.')
output appUrl string = app.outputs.appUrl

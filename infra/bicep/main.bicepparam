using 'main.bicep'

param common = {
  resourcePrefix: 'lca'
  environment: 'prod'
  instance: '001'
  location: 'francecentral'
}

// The deploy workflow sets LCA_IMAGE to the image it just pushed (ghcr.io/wanteex/lifecounterassist:<sha>-amd64).
param image = readEnvironmentVariable('LCA_IMAGE', 'ghcr.io/wanteex/lifecounterassist:latest')

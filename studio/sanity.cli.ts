import {defineCliConfig} from 'sanity/cli'

const projectId = process.env.SANITY_STUDIO_PROJECT_ID

if (!projectId) {
  throw new Error('Set SANITY_STUDIO_PROJECT_ID in studio/.env before using the Sanity CLI.')
}

export default defineCliConfig({
  api: {
    projectId,
    dataset: process.env.SANITY_STUDIO_DATASET || 'production',
  },
  deployment: {
    appId: 'xq7khawqy3266nanwsqve0yq',
  },
})

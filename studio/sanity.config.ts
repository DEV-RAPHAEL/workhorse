import {defineConfig} from 'sanity'
import {structureTool} from 'sanity/structure'
import {schemaTypes} from './schemaTypes'

const projectId = process.env.SANITY_STUDIO_PROJECT_ID

if (!projectId) {
  throw new Error('Set SANITY_STUDIO_PROJECT_ID in studio/.env before starting Sanity Studio.')
}

export default defineConfig({
  name: 'workhorse-studio',
  title: 'Work Horse Tech Limited',
  projectId,
  dataset: process.env.SANITY_STUDIO_DATASET || 'production',
  basePath: process.env.SANITY_STUDIO_BASE_PATH || '/',
  plugins: [structureTool()],
  schema: {types: schemaTypes},
})

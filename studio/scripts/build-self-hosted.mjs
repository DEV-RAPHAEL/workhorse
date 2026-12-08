import {spawnSync} from 'node:child_process'
import {readFileSync, writeFileSync} from 'node:fs'
import path from 'node:path'
import {fileURLToPath} from 'node:url'

const studioDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const npmCli = process.env.npm_execpath
if (!npmCli) throw new Error('Run this script with `npm run build:self-hosted`.')

const result = spawnSync(process.execPath, [npmCli, 'run', 'build'], {
  cwd: studioDir,
  env: {...process.env, SANITY_STUDIO_BASE_PATH: '/studio'},
  stdio: 'inherit',
})

if (result.error) throw result.error
if (result.status !== 0) process.exit(result.status ?? 1)

const distDir = path.join(studioDir, 'dist')
for (const relativePath of ['index.html', path.join('static', 'manifest.webmanifest')]) {
  const filePath = path.join(distDir, relativePath)
  const content = readFileSync(filePath, 'utf8')
  writeFileSync(filePath, content.replaceAll('/static/', '/studio/static/'))
}

writeFileSync(path.join(distDir, '.htaccess'), [
  'RewriteEngine On',
  'RewriteBase /studio/',
  'RewriteCond %{REQUEST_FILENAME} !-f',
  'RewriteCond %{REQUEST_FILENAME} !-d',
  'RewriteRule ^ index.html [L]',
  '',
].join('\n'))

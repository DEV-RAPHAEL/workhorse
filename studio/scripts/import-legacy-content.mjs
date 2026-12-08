import {createReadStream, existsSync, readFileSync} from 'node:fs'
import path from 'node:path'
import vm from 'node:vm'
import {fileURLToPath} from 'node:url'
import {createClient} from '@sanity/client'

const studioDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const rootDir = path.resolve(studioDir, '..')
const envPath = path.join(studioDir, '.env')

if (existsSync(envPath)) {
  for (const line of readFileSync(envPath, 'utf8').split(/\r?\n/)) {
    const match = /^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/.exec(line)
    if (match && !process.env[match[1]]) process.env[match[1]] = match[2].replace(/^(['"])(.*)\1$/, '$2')
  }
}

const projectId = process.env.SANITY_STUDIO_PROJECT_ID
const dataset = process.env.SANITY_STUDIO_DATASET || 'production'
const token = process.env.SANITY_API_TOKEN
if (!projectId || !token) {
  throw new Error('Set SANITY_STUDIO_PROJECT_ID and SANITY_API_TOKEN in studio/.env before importing.')
}

const html = readFileSync(path.join(rootDir, 'index.html'), 'utf8')
const script = /<script type="text\/x-dc"[^>]*>([\s\S]*?)<\/script>/.exec(html)
if (!script) throw new Error('Could not find the website content script in index.html.')
const source = script[1].split('class Component extends DCLogic {')[0]
const resources = {
  pTank: 'assets/tank.jpg',
  pCalib: 'assets/calib.jpg',
  pCalibration: 'assets/calibration.jpg',
  pWalkway: 'assets/walkway.jpg',
  pTruck1: 'assets/truck1.jpg',
  pTruck2: 'assets/truck2.jpg',
  pPump: 'assets/pump.jpg',
  pIntegrity: 'assets/integrity.jpg',
  pHydrant: 'assets/fire-hydrant.jpg',
  pPipes: 'assets/pipes.jpg',
  pHaulage: 'assets/haulage.jpg',
  pTanker: 'assets/tanker.jpg',
}
const context = {window: {__resources: resources}}
vm.createContext(context)
new vm.Script(`${source}\nglobalThis.seed = {SERVICES, CASES, POSTS}`).runInContext(context)

const client = createClient({projectId, dataset, apiVersion: '2025-02-19', token, useCdn: false})
const imageAssets = new Map()

async function imageReference(relativePath) {
  if (!relativePath) return undefined
  if (imageAssets.has(relativePath)) return imageAssets.get(relativePath)
  const absolutePath = path.resolve(rootDir, relativePath)
  if (!absolutePath.startsWith(rootDir + path.sep) || !existsSync(absolutePath)) {
    throw new Error(`Image file not found or outside the site folder: ${relativePath}`)
  }
  const filename = path.basename(absolutePath)
  const existingAssetId = await client.fetch(
    '*[_type == "sanity.imageAsset" && originalFilename == $filename][0]._id',
    {filename},
  )
  if (existingAssetId) {
    const reference = {_type: 'image', asset: {_type: 'reference', _ref: existingAssetId}}
    imageAssets.set(relativePath, reference)
    return reference
  }
  const extension = path.extname(absolutePath).toLowerCase()
  const contentType = extension === '.png' ? 'image/png' : extension === '.webp' ? 'image/webp' : 'image/jpeg'
  const asset = await client.assets.upload('image', createReadStream(absolutePath), {
    filename,
    contentType,
  })
  const reference = {_type: 'image', asset: {_type: 'reference', _ref: asset._id}}
  imageAssets.set(relativePath, reference)
  return reference
}

function portableText(paragraphs) {
  return paragraphs.map((text, index) => ({
    _key: `paragraph-${index + 1}`,
    _type: 'block',
    style: 'normal',
    markDefs: [],
    children: [{_key: `span-${index + 1}`, _type: 'span', text, marks: []}],
  }))
}

function legacyPublicationDate(label, title) {
  const match = /^([A-Za-z]{3})\s+(\d{4})$/.exec(label)
  const monthIndex = match
    ? ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'].indexOf(match[1])
    : -1
  const year = match ? Number(match[2]) : NaN
  if (monthIndex < 0 || !Number.isInteger(year)) {
    throw new Error(`Invalid publication date "${label}" for "${title}".`)
  }
  return new Date(Date.UTC(year, monthIndex, 1, 12)).toISOString()
}

const {SERVICES, CASES, POSTS} = context.seed
const documents = []

for (const [index, item] of SERVICES.entries()) {
  documents.push({
    _id: `service-${item.slug}`,
    _type: 'service',
    title: item.title,
    slug: {_type: 'slug', current: item.slug},
    order: index + 1,
    image: await imageReference(item.img),
    imagePosition: item.pos || 'center 32%',
    blurb: item.blurb,
    body: portableText(item.body),
    scope: item.scope,
  })
}

for (const [index, item] of CASES.entries()) {
  const gallery = []
  for (const [galleryIndex, photo] of item.gallery.entries()) {
    gallery.push({
      _key: `gallery-${galleryIndex + 1}`,
      image: await imageReference(photo.src),
      caption: photo.cap,
    })
  }
  documents.push({
    _id: `case-${item.slug}`,
    _type: 'caseStudy',
    client: item.client,
    title: item.title,
    slug: {_type: 'slug', current: item.slug},
    order: index + 1,
    location: item.location,
    scope: item.scope,
    photoLabel: item.photo,
    image: await imageReference(item.img),
    gallery,
    brief: item.brief,
    approach: item.approach,
    outcome: item.outcome,
  })
}

for (const item of POSTS) {
  documents.push({
    _id: `post-${item.slug}`,
    _type: 'post',
    title: item.title,
    slug: {_type: 'slug', current: item.slug},
    category: item.tag,
    publishedAt: legacyPublicationDate(item.date, item.title),
    readTime: item.read,
    excerpt: item.excerpt,
    body: portableText(item.body),
    published: true,
  })
}

const transaction = client.transaction()
for (const document of documents) transaction.createOrReplace(document)
await transaction.commit()
console.log(`Imported ${SERVICES.length} services, ${CASES.length} case studies, and ${POSTS.length} published blog posts.`)

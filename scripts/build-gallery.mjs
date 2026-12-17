// Builds what /gallery needs from public/images_optimized: a small thumbnail
// per photo, and lib/gallery-photos.json with each photo's size so the grid
// can reserve space before anything loads. Run with `yarn gallery`.
import fs from 'node:fs/promises'
import sharp from 'sharp'

const ROOT = 'public/images_optimized'
const CATEGORIES = ['me', 'food', 'nature']
const THUMB_WIDTH = 600
const THUMB_QUALITY = 70

const gallery = {}
for (const category of CATEGORIES) {
  const names = (await fs.readdir(`${ROOT}/${category}`))
    .filter(name => name.endsWith('.webp'))
    .sort((a, b) => a.localeCompare(b, 'en', { numeric: true }))
  await fs.mkdir(`${ROOT}/thumbs/${category}`, { recursive: true })

  if (!names.length) throw new Error(`No photos found in ${ROOT}/${category}`)

  gallery[category] = []
  for (const name of names) {
    const photo = sharp(`${ROOT}/${category}/${name}`)
    const { width, height } = await photo.metadata()
    await photo
      .resize({ width: THUMB_WIDTH, withoutEnlargement: true })
      .webp({ quality: THUMB_QUALITY })
      .toFile(`${ROOT}/thumbs/${category}/${name}`)
    gallery[category].push({ name, width, height })
  }
  console.log(`${category}: ${names.length} photos`)
}

await fs.writeFile(
  'lib/gallery-photos.json',
  JSON.stringify(gallery, null, 2) + '\n'
)

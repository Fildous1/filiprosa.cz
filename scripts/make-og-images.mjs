/**
 * Generates the social-media preview images (1200×630 JPEG) for pages whose
 * artwork is not already 1200×630: the Mafoš scan is cover-cropped, the Rosník
 * banner (1198×176) is centred on the site's dark background instead of being
 * stretched or badly cropped by Facebook, LinkedIn & co.
 *
 *   node scripts/make-og-images.mjs
 *
 * The default preview (public/images/og.jpg) is a ready-made 1200×630 photo.
 */
import sharp from 'sharp'

const W = 1200
const H = 630
const BG = '#131010' // --color-dark

/** Fit `src` inside the card (with `pad` px margin) on the dark background. */
async function card(src, out, pad) {
  const fitted = await sharp(src)
    .resize({ width: W - pad * 2, height: H - pad * 2, fit: 'inside' })
    .toBuffer()
  await sharp({ create: { width: W, height: H, channels: 3, background: BG } })
    .composite([{ input: fitted, gravity: 'centre' }])
    .jpeg({ quality: 86, mozjpeg: true, progressive: true })
    .toFile(out)
  console.log(`✓ ${out}`)
}

await sharp('public/images/mafos/results/mafos-full.jpg')
  .resize({ width: W, height: H, fit: 'cover' })
  .jpeg({ quality: 86, mozjpeg: true, progressive: true })
  .toFile('public/images/og-mafos.jpg')
console.log('✓ public/images/og-mafos.jpg')

await card('public/images/rosnik.png', 'public/images/og-rosnik.jpg', 60)

/**
 * Vyrobí počáteční sadu fotek hero a „o mně" pro CDN (site/hero-*.webp,
 * site/profile-*.webp) — stejné názvy a šířky, jaké pak přepisuje adpan
 * (viz lib/site-images.ts).
 *
 *   node scripts/seed-site-images.mjs [hero-zdroj] [profile-zdroj]
 *
 * Bez argumentů vezme fotky, které na webu právě visí:
 *   cdn-upload/site/landing.png  → hero-*.webp
 *   cdn-upload/site/profile.jpg  → profile-*.webp
 *
 * Výstup jde do cdn-upload/site/. Na CDN se nic nenahrává samo — na konci se
 * vypíšou příkazy, které to udělají (pozor: sync-r2.ps1 používá `rclone sync`,
 * který z bucketu maže vše, co není v cdn-upload; na tohle ho nepoužívej).
 */
import sharp from 'sharp'
import { mkdir } from 'node:fs/promises'
import { join, basename } from 'node:path'

const OUT = 'cdn-upload/site'

// Musí odpovídat SITE_IMAGES v lib/site-images.ts
const JOBS = [
  { name: 'hero', src: process.argv[2] ?? 'cdn-upload/site/landing.png', widths: [640, 960, 1280, 1920], quality: 80 },
  { name: 'profile', src: process.argv[3] ?? 'cdn-upload/site/profile.jpg', widths: [480, 720, 960, 1280], quality: 85 },
]

await mkdir(OUT, { recursive: true })
const written = []

for (const job of JOBS) {
  const { width: srcW } = await sharp(job.src).metadata()
  for (const w of job.widths) {
    // Nezvětšovat; užší zdroj se zapíše v původní šířce pod názvem varianty
    const file = join(OUT, `${job.name}-${w}.webp`)
    await sharp(job.src)
      .rotate() // respektuje EXIF orientaci
      .resize({ width: Math.min(w, srcW), withoutEnlargement: true })
      .webp({ quality: job.quality })
      .toFile(file)
    written.push(file)
  }
  console.log(`✓ ${job.name}: ${job.widths.join(', ')} px  ←  ${job.src}`)
}

console.log('\nNahrání do R2 (z cdn-worker/, po přihlášení `npx wrangler login`):\n')
for (const f of written) {
  console.log(
    `npx wrangler r2 object put filiprosa-cdn/site/${basename(f)} --remote --file ../${f.replace(/\\/g, '/')} --content-type image/webp --cache-control no-cache`,
  )
}

/**
 * CDN API Client for admin operations.
 *
 * The CDN server (cdn.filiprosa.cz) exposes a simple API:
 *   POST /api/upload   — Upload file(s), body: FormData { file, path }
 *   POST /api/manifest — Save manifest, body: { type: 'gallery'|'museum'|'rosnik', data: object }
 *   POST /api/delete   — Delete a file, body: { path: string }
 *
 * All endpoints require Authorization header with the admin token.
 */

import { CDN_URL } from './cdn'
import { extractExifSegment, injectExifSegment, getCaptureYear } from './exif'
import { SITE_IMAGES, siteImageFile, type SiteImageKey } from './site-images'

const API_BASE = `${CDN_URL}api`

function authHeaders(): HeadersInit {
  const token = sessionStorage.getItem('__fr_admin_auth') || ''
  return {
    'Authorization': `Bearer ${token}`,
    'X-Api-Key': token,
  }
}

/* ------------------------------------------------------------------ */
/*  Manifest fetching (public — no auth needed)                       */
/* ------------------------------------------------------------------ */

export interface GalleryImage {
  filename: string
  caption: { cs: string; en: string }
  tags?: string[]
  featured?: boolean
  analog?: boolean
  year?: number
}

export interface GalleryAlbum {
  slug: string
  title: { cs: string; en: string }
  description: { cs: string; en: string }
  hidden?: boolean
  images: GalleryImage[]
}

export interface GalleryManifest {
  albums: GalleryAlbum[]
  updatedAt?: number  // Unix timestamp for cache-busting
}

export interface Camera {
  id: number
  brand: string
  model: string
  description: { cs: string; en: string }
  type: string
  sensor: string
  isAnalog: boolean
  hasFlash: boolean
  isWorking: boolean
  releaseYear: number
  releaseCountry: { cs: string; en: string }
  acquisitionYear: number
  purchasePrice: number
  note?: { cs: string; en: string }
  link?: string
  image: string
  galleryImages?: string[]
  sampleImages?: string[]
}

export interface MuseumManifest {
  cameras: Camera[]
  cameraTypes: string[]
}

export interface MagazineIssue {
  id: number
  title: { cs: string; en: string }
  date: { cs: string; en: string }
  description: { cs: string; en: string }
  pdf: string
  thumbnail: string
}

export interface RosnikManifest {
  issues: MagazineIssue[]
}

/** Banner shown at the top of the Contact section. Editable in admin. */
export interface ContactNotice {
  enabled: boolean
  text: { cs: string; en: string }
  color: string      // hex, e.g. "#3bc442"
  fontSize: number   // px
  bold: boolean
}

/** Fetch a manifest JSON from the CDN. */
export interface SiteManifest {
  aboutP1Cs?: string
  aboutP1En?: string
  aboutP2Cs?: string
  aboutP2En?: string
  heroLine1Cs?: string
  heroLine1En?: string
  heroLine2Cs?: string
  heroLine2En?: string
  heroDescCs?: string
  heroDescEn?: string
  contactNotice?: ContactNotice
}

export async function fetchManifest<T>(type: 'gallery' | 'museum' | 'rosnik' | 'gear' | 'services' | 'users' | 'site' | 'pricelist' | 'graphics' | 'faq'): Promise<T> {
  const res = await fetch(`${CDN_URL}${type}.json`, { cache: 'no-store' })
  if (!res.ok) throw new Error(`Failed to fetch ${type} manifest: ${res.status}`)
  return res.json()
}

export async function fetchGallery(): Promise<GalleryManifest> {
  return fetchManifest<GalleryManifest>('gallery')
}

export async function fetchMuseum(): Promise<MuseumManifest> {
  return fetchManifest<MuseumManifest>('museum')
}

export async function fetchRosnik(): Promise<RosnikManifest> {
  return fetchManifest<RosnikManifest>('rosnik')
}

export interface GearManifest {
  images: Record<string, string> // sectionKey -> filename
}

export async function fetchGear(): Promise<GearManifest> {
  try {
    return await fetchManifest<GearManifest>('gear')
  } catch {
    return { images: {} }
  }
}

export function gearImageUrl(filename: string): string {
  return `${CDN_URL}gear/${filename}`
}

export interface ServicesManifest {
  images: Record<string, string> // cardKey -> filename
}

export async function fetchServices(): Promise<ServicesManifest> {
  try {
    return await fetchManifest<ServicesManifest>('services')
  } catch {
    return { images: {} }
  }
}

export function servicesImageUrl(filename: string): string {
  return `${CDN_URL}services/${filename}`
}

export interface PricelistPhotoItem {
  key: string // 'portrait' | 'event' | 'product'
  name: { cs: string; en: string }
  price: { cs: string; en: string }
  note: { cs: string; en: string }
  description: { cs: string; en: string }
  image?: string // filename in pricelist/ directory
}

export interface PricelistRow {
  name: { cs: string; en: string }
  note: { cs: string; en: string }
  price: { cs: string; en: string }
}

export interface PricelistSection {
  title: { cs: string; en: string }
  items: PricelistRow[]
}

export interface PricelistManifest {
  photography: PricelistPhotoItem[]
  technical: PricelistSection
  extras: PricelistSection
  travel: { cs: string; en: string }
}

export async function fetchPricelist(): Promise<PricelistManifest | null> {
  try {
    return await fetchManifest<PricelistManifest>('pricelist')
  } catch {
    return null
  }
}

export function pricelistImageUrl(filename: string): string {
  return `${CDN_URL}pricelist/${filename}`
}

export interface GraphicsItem {
  id: string
  title: { cs: string; en: string }
  format: string // e.g. "PNG", "PDF", "ZIP"
  description: { cs: string; en: string }
  file?: string  // filename of downloadable asset in graphics/
  image?: string // preview image filename in graphics/
}

export interface GraphicsManifest {
  items: GraphicsItem[]
}

export async function fetchGraphics(): Promise<GraphicsManifest> {
  try {
    return await fetchManifest<GraphicsManifest>('graphics')
  } catch {
    return { items: [] }
  }
}

export function graphicsAssetUrl(filename: string): string {
  return `${CDN_URL}graphics/${filename}`
}

export interface FaqItem {
  id: string
  question: { cs: string; en: string }
  answer: { cs: string; en: string }
}

export interface FaqManifest {
  items: FaqItem[]
}

export async function fetchFaq(): Promise<FaqManifest> {
  try {
    return await fetchManifest<FaqManifest>('faq')
  } catch {
    return { items: [] }
  }
}

export async function fetchSite(): Promise<SiteManifest> {
  try {
    return await fetchManifest<SiteManifest>('site')
  } catch {
    return {}
  }
}

/* ------------------------------------------------------------------ */
/*  CDN asset URL helpers                                             */
/* ------------------------------------------------------------------ */

/** Build full CDN URL for a gallery image (full-size). */
export function galleryImageUrl(albumSlug: string, filename: string, version?: number): string {
  const base = `${CDN_URL}gallery/${encodeURIComponent(albumSlug)}/${encodeURIComponent(filename)}`
  return version ? `${base}?v=${version}` : base
}

/** Build full CDN URL for a gallery thumbnail (720px). */
export function galleryThumbUrl(albumSlug: string, filename: string, version?: number): string {
  const base = `${CDN_URL}gallery/${encodeURIComponent(albumSlug)}/thumbs/${encodeURIComponent(filename)}`
  return version ? `${base}?v=${version}` : base
}

/** Build full CDN URL for a museum camera image. */
export function museumImageUrl(cameraId: number, filename: string): string {
  return `${CDN_URL}museum/${encodeURIComponent(cameraId)}/${encodeURIComponent(filename)}`
}

/** Build full CDN URL for a rosnik asset (pdf or thumbnail). */
export function rosnikAssetUrl(path: string): string {
  // Encode each segment but preserve path separators
  const safePath = path.split('/').map(s => encodeURIComponent(s)).join('/')
  return `${CDN_URL}rosnik/${safePath}`
}

/* ------------------------------------------------------------------ */
/*  Admin operations (require auth)                                   */
/* ------------------------------------------------------------------ */

/** Upload file(s) to a CDN path. */
export async function uploadFiles(
  files: File[],
  destinationPath: string,
): Promise<{ success: boolean; urls: string[] }> {
  const formData = new FormData()
  formData.append('path', destinationPath)
  for (const file of files) {
    formData.append('files', file)
  }

  const res = await fetch(`${API_BASE}/upload`, {
    method: 'POST',
    headers: authHeaders(),
    body: formData,
  })

  if (!res.ok) {
    throw new Error(`Upload failed (${res.status})`)
  }

  return res.json()
}

/** Save a manifest to the CDN. Automatically adds `updatedAt` timestamp. */
export async function saveManifest(
  type: 'gallery' | 'museum' | 'rosnik' | 'gear' | 'services' | 'site' | 'pricelist' | 'graphics' | 'faq',
  data: GalleryManifest | MuseumManifest | RosnikManifest | GearManifest | ServicesManifest | SiteManifest | PricelistManifest | GraphicsManifest | FaqManifest,
): Promise<void> {
  // Stamp with current time for cache-busting
  const stamped = { ...data, updatedAt: Date.now() }
  const res = await fetch(`${API_BASE}/manifest`, {
    method: 'POST',
    headers: {
      ...authHeaders(),
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ type, data: stamped }),
  })

  if (!res.ok) {
    throw new Error(`Manifest save failed (${res.status})`)
  }
}

/** Upload a single batch of files with XHR progress tracking. */
function uploadBatchWithProgress(
  files: File[],
  destinationPath: string,
  onProgress: (loaded: number, total: number) => void,
): Promise<{ success: boolean; urls: string[] }> {
  return new Promise((resolve, reject) => {
    const formData = new FormData()
    formData.append('path', destinationPath)
    for (const file of files) {
      formData.append('files', file)
    }

    const xhr = new XMLHttpRequest()
    xhr.open('POST', `${CDN_URL}api/upload`)

    const token = sessionStorage.getItem('__fr_admin_auth') || ''
    xhr.setRequestHeader('Authorization', `Bearer ${token}`)
    xhr.setRequestHeader('X-Api-Key', token)

    xhr.upload.addEventListener('progress', (e) => {
      if (e.lengthComputable) {
        onProgress(e.loaded, e.total)
      }
    })

    xhr.addEventListener('load', () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        try {
          resolve(JSON.parse(xhr.responseText))
        } catch {
          resolve({ success: true, urls: [] })
        }
      } else {
        reject(new Error(`Upload failed: ${xhr.status} ${xhr.responseText}`))
      }
    })

    xhr.addEventListener('error', () => reject(new Error('Upload failed: network error')))
    xhr.addEventListener('abort', () => reject(new Error('Upload aborted')))

    xhr.send(formData)
  })
}

/**
 * Upload file(s) with progress tracking.
 * Files are uploaded one at a time for maximum reliability on shared hosting.
 */
export async function uploadFilesWithProgress(
  files: File[],
  destinationPath: string,
  onProgress: (loaded: number, total: number) => void,
): Promise<{ success: boolean; urls: string[] }> {
  const totalSize = files.reduce((sum, f) => sum + f.size, 0)
  let uploadedSize = 0
  const allUrls: string[] = []

  for (let i = 0; i < files.length; i++) {
    const file = files[i]

    const result = await uploadBatchWithProgress([file], destinationPath, (loaded, total) => {
      const fileProgress = total > 0 ? loaded / total : 0
      onProgress(uploadedSize + fileProgress * file.size, totalSize)
    })

    uploadedSize += file.size
    onProgress(uploadedSize, totalSize)
    allUrls.push(...result.urls)
  }

  return { success: true, urls: allUrls }
}

/* ------------------------------------------------------------------ */
/*  Client-side image resizing                                        */
/* ------------------------------------------------------------------ */

/**
 * Resize an image file so the longer edge is at most `maxEdge` px.
 * If the image is already smaller, returns the original file unchanged.
 * Output is always JPEG at the given quality (0-1).
 *
 * The canvas re-encode strips all metadata, so the original JPEG's EXIF
 * segment is lifted out beforehand and spliced back into the resized file —
 * no EXIF metadata is lost.
 */
export function resizeImage(
  file: File,
  maxEdge: number,
  quality = 0.85,
): Promise<File> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    const url = URL.createObjectURL(file)
    img.onload = () => {
      URL.revokeObjectURL(url)
      const { width, height } = img

      // Don't enlarge — original is returned untouched, EXIF included
      if (width <= maxEdge && height <= maxEdge) {
        resolve(file)
        return
      }

      const ratio = Math.min(maxEdge / width, maxEdge / height)
      const newW = Math.round(width * ratio)
      const newH = Math.round(height * ratio)

      const canvas = document.createElement('canvas')
      canvas.width = newW
      canvas.height = newH
      const ctx = canvas.getContext('2d')!
      ctx.imageSmoothingEnabled = true
      ctx.imageSmoothingQuality = 'high'
      ctx.drawImage(img, 0, 0, newW, newH)

      canvas.toBlob(
        async (blob) => {
          if (!blob) { reject(new Error('Failed to resize image')); return }
          // Keep original extension for naming, but content is JPEG
          const ext = file.name.split('.').pop()?.toLowerCase()
          const name = ext === 'jpg' || ext === 'jpeg' ? file.name : file.name.replace(/\.[^.]+$/, '.jpg')
          // Re-attach the original EXIF segment (canvas dropped it)
          let finalBlob: Blob = blob
          try {
            const exif = await extractExifSegment(file)
            if (exif) finalBlob = await injectExifSegment(blob, exif)
          } catch {
            // If EXIF handling fails, fall back to the resized image without it
          }
          resolve(new File([finalBlob], name, { type: 'image/jpeg' }))
        },
        'image/jpeg',
        quality,
      )
    }
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('Failed to load image for resizing')) }
    img.src = url
  })
}

/**
 * Resize and upload both full-size (1920px) and thumbnail (720px) versions.
 * Both keep the original EXIF metadata. Also reads the capture year from
 * each photo's EXIF \u2014 `years[i]` corresponds to `filenames[i]` (undefined
 * when the photo has no usable EXIF date).
 *
 * Pass `existingFilenames` (the album's current filenames) so the next index
 * is picked above the highest existing one. Using a plain count is unsafe:
 * gaps from mid-album deletes (e.g. count=3 but max=005) would let new files
 * collide with \u2014 and overwrite \u2014 kept photos.
 */
export async function uploadGalleryImagesWithResize(
  files: File[],
  albumSlug: string,
  existingFilenames: readonly string[],
  onProgress: (loaded: number, total: number) => void,
): Promise<{ filenames: string[]; years: (number | undefined)[] }> {
  const stripAccents = (str: string) => str.normalize('NFD').replace(/[\u0300-\u036f]/g, '')
  const clean = stripAccents(albumSlug).replace(/[^a-z0-9]/g, '')

  // Find the highest numeric suffix among existing filenames matching the
  // `<clean><digits>` pattern. Filenames that don't match still count toward
  // the collision set below.
  const indexRe = new RegExp(`^${clean}(\\d+)`, 'i')
  const usedNames = new Set<string>(existingFilenames)
  let maxIdx = 0
  for (const name of existingFilenames) {
    const m = name.match(indexRe)
    if (m) {
      const n = parseInt(m[1], 10)
      if (!Number.isNaN(n) && n > maxIdx) maxIdx = n
    }
  }

  const filenames: string[] = []
  const years: (number | undefined)[] = []

  // Process and upload sequentially for reliability
  const totalSteps = files.length * 2 // full + thumb per file
  let completedSteps = 0
  let nextIdx = maxIdx + 1

  for (let i = 0; i < files.length; i++) {
    const file = files[i]
    // Pick the next index above the highest used one, skipping any that would
    // still somehow collide (defensive).
    let baseName: string
    do {
      baseName = `${clean}${String(nextIdx).padStart(3, '0')}.jpg`
      nextIdx++
    } while (usedNames.has(baseName))
    usedNames.add(baseName)
    filenames.push(baseName)

    // Read the capture year from the original EXIF before any processing
    years.push(await getCaptureYear(file))

    // Resize to full-size (1920px longer edge)
    const fullSize = await resizeImage(file, 1920, 0.88)
    const fullFile = new File([fullSize], baseName, { type: 'image/jpeg' })

    // Upload full-size
    await uploadBatchWithProgressExported([fullFile], `gallery/${albumSlug}`, (loaded, total) => {
      const stepProgress = total > 0 ? loaded / total : 0
      onProgress(completedSteps + stepProgress * 0.5, totalSteps)
    })
    completedSteps += 1

    // Resize to thumbnail (720px longer edge)
    const thumb = await resizeImage(file, 720, 0.80)
    const thumbFile = new File([thumb], baseName, { type: 'image/jpeg' })

    // Upload thumbnail
    await uploadBatchWithProgressExported([thumbFile], `gallery/${albumSlug}/thumbs`, (loaded, total) => {
      const stepProgress = total > 0 ? loaded / total : 0
      onProgress(completedSteps + stepProgress * 0.5, totalSteps)
    })
    completedSteps += 1
    onProgress(completedSteps, totalSteps)
  }

  return { filenames, years }
}

/** Zmenší obrázek na `width` px (nikdy nezvětšuje) a zakóduje ho do WebP. */
async function renderWebp(img: HTMLImageElement, width: number, quality: number): Promise<Blob> {
  const w = Math.min(width, img.naturalWidth)
  const h = Math.round(img.naturalHeight * (w / img.naturalWidth))
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d')!
  ctx.imageSmoothingEnabled = true
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(img, 0, 0, w, h)

  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/webp', quality))
  // Prohlížeč bez WebP enkodéru (starší Safari) tiše vrátí PNG — to by přepsalo
  // .webp soubor obsahem v jiném formátu, radši skončit chybou.
  if (!blob || blob.type !== 'image/webp') {
    throw new Error('This browser cannot encode WebP — use Chrome, Edge or Firefox for image uploads')
  }
  return blob
}

/**
 * Nahraje fotku hero / „o mně" sekce. Z jednoho originálu vyrobí v prohlížeči
 * všechny šířky z SITE_IMAGES (WebP) a každou uloží pod pevným názvem do site/,
 * čímž přepíše předchozí fotku. Web žádný manifest nepotřebuje.
 *
 * Když je originál užší než některá varianta, soubor se zapíše stejně (v
 * původním rozlišení) — jinak by po výměně zůstala na CDN stará fotka.
 */
export async function uploadSiteImage(
  file: File,
  key: SiteImageKey,
  onProgress?: (done: number, total: number) => void,
): Promise<void> {
  const url = URL.createObjectURL(file)
  let img: HTMLImageElement
  try {
    img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image()
      el.onload = () => resolve(el)
      el.onerror = () => reject(new Error('Could not read this image'))
      el.src = url
    })
  } finally {
    URL.revokeObjectURL(url)
  }

  const { widths, quality } = SITE_IMAGES[key]
  // Nejdřív vyrobit všechny varianty — když kódování selže, na CDN se nezmění nic
  const variants: File[] = []
  for (const w of widths) {
    const blob = await renderWebp(img, w, quality)
    variants.push(new File([blob], siteImageFile(key, w), { type: 'image/webp' }))
  }

  for (let i = 0; i < variants.length; i++) {
    onProgress?.(i, variants.length)
    await uploadBatchWithProgress([variants[i]], 'site', () => {})
  }
  onProgress?.(variants.length, variants.length)
}

/** Exported version of batch upload for use by resize function. */
function uploadBatchWithProgressExported(
  files: File[],
  destinationPath: string,
  onProgress: (loaded: number, total: number) => void,
): Promise<{ success: boolean; urls: string[] }> {
  return uploadBatchWithProgress(files, destinationPath, onProgress)
}

/* ------------------------------------------------------------------ */
/*  Contact form                                                      */
/* ------------------------------------------------------------------ */

/**
 * Send a contact form email via the CDN API.
 * Requires POST /api/contact endpoint on cdn.filiprosa.cz.
 */
export async function sendContactEmail(data: {
  name: string
  email: string
  message: string
  locale: string
}): Promise<void> {
  const res = await fetch(`${CDN_URL}api/contact`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  })
  if (!res.ok) {
    const text = await res.text()
    throw new Error(text || `Contact send failed: ${res.status}`)
  }
}

/** Delete a file from the CDN. */
export async function deleteFile(path: string): Promise<void> {
  const res = await fetch(`${API_BASE}/delete`, {
    method: 'POST',
    headers: {
      ...authHeaders(),
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ path }),
  })

  if (!res.ok) {
    throw new Error(`Delete failed (${res.status})`)
  }
}

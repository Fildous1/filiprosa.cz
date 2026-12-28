/**
 * Fotky hero a „o mně" sekce: jeden soubor = jedno místo.
 *
 * Obrázky žijí na CDN pod pevnými názvy (site/hero-640.webp, …). Admin je při
 * nahrání přepíše, web je čte přímo odtud — žádný statický default, žádný
 * manifest a žádné přepnutí po načtení.
 *
 * Šířky a kvalita musí odpovídat scripts/seed-site-images.mjs (ten vyrobí
 * počáteční sadu souborů pro CDN).
 */
import { CDN_URL } from './cdn'

export type SiteImageKey = 'hero' | 'profile'

export const SITE_IMAGES: Record<
  SiteImageKey,
  { widths: number[]; fallbackWidth: number; quality: number }
> = {
  hero: { widths: [640, 960, 1280, 1920], fallbackWidth: 1280, quality: 0.8 },
  profile: { widths: [480, 720, 960, 1280], fallbackWidth: 960, quality: 0.85 },
}

/** Název souboru jedné varianty na CDN (relativně k site/). */
export function siteImageFile(key: SiteImageKey, width: number): string {
  return `${key}-${width}.webp`
}

/** URL jedné varianty. `version` obchází cache prohlížeče hned po nahrání. */
export function siteImageSrc(key: SiteImageKey, width?: number, version?: number): string {
  const w = width ?? SITE_IMAGES[key].fallbackWidth
  const url = `${CDN_URL}site/${siteImageFile(key, w)}`
  return version ? `${url}?v=${version}` : url
}

export function siteImageSrcSet(key: SiteImageKey, version?: number): string {
  return SITE_IMAGES[key].widths
    .map((w) => `${siteImageSrc(key, w, version)} ${w}w`)
    .join(', ')
}

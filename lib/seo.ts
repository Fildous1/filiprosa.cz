import type { Metadata } from 'next'

export const SITE_URL = 'https://filiprosa.cz'
export const SITE_NAME = 'Filip Rosa'

/** Výchozí náhled pro sdílení (1200×630 JPEG, public/images/og.jpg). */
export const DEFAULT_OG_IMAGE = '/images/og.jpg'

type PageSeo = {
  /** Krátký název stránky — root layout k němu přidá „| Filip Rosa". */
  title: string
  description: string
  /** Kratší popis pro sdílení; když chybí, použije se `description`. */
  shareDescription?: string
  /** Cesta bez koncového lomítka, např. '/galerie'. */
  path: string
  /** Náhledový obrázek (1200×630) — relativní k webu, výchozí je og.jpg. */
  image?: string
  imageAlt?: string
}

/**
 * Kompletní metadata jedné stránky.
 *
 * Next.js `openGraph` a `twitter` z dětského layoutu NEmerguje s rodičovským,
 * ale celé nahrazuje. Proto tu musí být všechno (type, siteName, locale, obrázek)
 * — dřív podstránky přišly o `og:type`, `og:site_name` a `og:locale`.
 */
export function pageMetadata({
  title,
  description,
  shareDescription,
  path,
  image = DEFAULT_OG_IMAGE,
  imageAlt,
}: PageSeo): Metadata {
  // Web běží s trailingSlash: true — kanonická URL i og:url musí mít lomítko,
  // jinak ukazují na adresu, která se přesměrovává.
  const url = `${path}/`
  const shareTitle = `${title} | ${SITE_NAME}`
  const alt = imageAlt ?? `${title} — ${SITE_NAME}`
  const desc = shareDescription ?? description

  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      type: 'website',
      siteName: SITE_NAME,
      locale: 'cs_CZ',
      alternateLocale: 'en_US',
      url,
      title: shareTitle,
      description: desc,
      images: [{ url: image, width: 1200, height: 630, alt }],
    },
    twitter: {
      card: 'summary_large_image',
      title: shareTitle,
      description: desc,
      images: [{ url: image, alt }],
    },
  }
}

import { pageMetadata } from '@/lib/seo'

export const metadata = pageMetadata({
  title: 'Ceník',
  description: 'Ceník služeb Filipa Rosy — focení, vyvolávání filmů, skenování a darkroom tisky.',
  shareDescription: 'Přehled cen za focení, vyvolávání, skenování a tisky.',
  path: '/cenik',
})

export default function CenikLayout({ children }: { children: React.ReactNode }) {
  return children
}

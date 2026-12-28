import { pageMetadata } from '@/lib/seo'

export const metadata = pageMetadata({
  title: 'Grafika ke stažení',
  description: 'Tapety, podklady a další grafické soubory od Filipa Rosy zdarma ke stažení.',
  shareDescription: 'Tapety a další grafiky zdarma ke stažení.',
  path: '/grafika',
})

export default function GrafikaLayout({ children }: { children: React.ReactNode }) {
  return children
}

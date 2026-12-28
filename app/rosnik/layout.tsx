import { pageMetadata } from '@/lib/seo'

export const metadata = pageMetadata({
  title: 'Nerovný Rosník',
  description: 'Nerovný Rosník — časopis s úvahami, články, básničkami a křížovkami. PDF verze ke stažení a prohlížení online.',
  shareDescription: 'Časopis s úvahami, články, básničkami a křížovkami.',
  path: '/rosnik',
  image: '/images/og-rosnik.jpg',
  imageAlt: 'Nerovný Rosník',
})

export default function RosnikLayout({ children }: { children: React.ReactNode }) {
  return children
}

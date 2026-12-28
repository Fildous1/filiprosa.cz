import { pageMetadata } from '@/lib/seo'

export const metadata = pageMetadata({
  title: 'Mafoš — DIY Film Scanner',
  description: '3D tisknutý filmový skener pro 35mm a svitkové filmy. Od prvního kartonového prototypu po finální verzi.',
  shareDescription: '3D tisknutý filmový skener pro skenování 35mm a svitkových filmů.',
  path: '/mafos',
  image: '/images/og-mafos.jpg',
  imageAlt: 'Mafoš — DIY Film Scanner',
})

export default function MafosLayout({ children }: { children: React.ReactNode }) {
  return children
}

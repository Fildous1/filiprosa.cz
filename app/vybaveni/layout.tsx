import { pageMetadata } from '@/lib/seo'

export const metadata = pageMetadata({
  title: 'Vybavení',
  description: 'Přehled vybavení Filipa Rosy — analogová a digitální těla, optika, filmy, temná komora a zvětšování.',
  shareDescription: 'Přehled fotografického vybavení — od těl fotoaparátů po temnou komoru.',
  path: '/vybaveni',
})

export default function VybaveniLayout({ children }: { children: React.ReactNode }) {
  return children
}

import { pageMetadata } from '@/lib/seo'

export const metadata = pageMetadata({
  title: 'Muzeum foťáků',
  description: 'Sbírka vintage analogových i digitálních fotoaparátů. Každý kus má svůj příběh, detailní fotky a technické specifikace.',
  shareDescription: 'Sbírka vintage fotoaparátů s příběhy a technickými specifikacemi.',
  path: '/muzeum',
})

export default function MuzeumLayout({ children }: { children: React.ReactNode }) {
  return children
}

import { pageMetadata } from '@/lib/seo'

export const metadata = pageMetadata({
  title: 'Časté dotazy',
  description: 'Odpovědi na nejčastější dotazy ohledně mých služeb — focení, vyvolávání, skenování a tisku.',
  shareDescription: 'Odpovědi na nejčastější dotazy ohledně mých služeb.',
  path: '/qna',
})

export default function QnaLayout({ children }: { children: React.ReactNode }) {
  return children
}

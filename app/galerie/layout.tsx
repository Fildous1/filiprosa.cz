import { pageMetadata } from '@/lib/seo'

export const metadata = pageMetadata({
  title: 'Galerie',
  description: 'Fotografické portfolio Filipa Rosy — analogová i digitální fotografie. Portréty, street, krajina a darkroom tisky.',
  shareDescription: 'Fotografické portfolio — analogová i digitální fotografie.',
  path: '/galerie',
})

export default function GalerieLayout({ children }: { children: React.ReactNode }) {
  return children
}

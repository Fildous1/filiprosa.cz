import { preconnect, preload } from 'react-dom'
import { DEFAULT_CDN_URL } from '@/lib/cdn'
import { siteImageSrc, siteImageSrcSet } from '@/lib/site-images'
import Navigation from '@/components/Navigation'
import HashScroll from '@/components/HashScroll'
import Hero from '@/components/Hero'
import Services from '@/components/Services'
import FeaturedPhotos from '@/components/FeaturedPhotos'
import Projects from '@/components/Projects'
import About from '@/components/About'
import Contact from '@/components/Contact'
import Footer from '@/components/Footer'
import BottomBlur from '@/components/BottomBlur'

export default function Home() {
  // The hero photo is the LCP element and lives on the CDN, so open that
  // connection and start the download before the client JS has hydrated.
  // The srcset/sizes must stay identical to the <img> in components/Hero.tsx.
  preconnect(DEFAULT_CDN_URL)
  preload(siteImageSrc('hero'), {
    as: 'image',
    imageSrcSet: siteImageSrcSet('hero'),
    imageSizes: '100vw',
    fetchPriority: 'high',
  })

  return (
    <>
      <HashScroll />
      <BottomBlur />
      <Navigation />
      <Hero />
      <div className="film-strip" />
      <Services />
      <div className="film-strip" />
      <FeaturedPhotos />
      <div className="film-strip" />
      <Projects />
      <div className="film-strip" />
      <About />
      <div className="film-strip" />
      <Contact />
      <Footer />
    </>
  )
}

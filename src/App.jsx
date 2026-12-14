import { useEffect } from 'react'
import './Premium.css'
import AdminApp from './admin/AdminApp'

import Navbar from './components/Navbar'
import Hero from './components/Hero'
import About from './components/About'
import Rooms from './components/Rooms'
import Packages from './components/Packages'
import Dining from './components/Dining'
import Booking from './components/Booking'
import Amenities from './components/Amenities'
import Gallery from './components/Gallery'
import FAQ from './components/FAQ'
import Contact from './components/Contact'
import Footer from './components/Footer'

function PublicSite() {
  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const hero = document.querySelector('.hero-section')
    let observer
    let animationFrame = 0

    if (!prefersReducedMotion && 'IntersectionObserver' in window) {
      const revealTargets = document.querySelectorAll(
        '.story-image, .story-copy, .section-heading, .room-card, .package-card, .dining-card, .facility-feature, .facility-parking, .gallery-item, .faq-intro, .faq-item, .contact-content, .contact-map'
      )

      observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-revealed')
            observer.unobserve(entry.target)
          }
        })
      }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 })

      revealTargets.forEach((target) => {
        target.classList.add('reveal-on-scroll')
        observer.observe(target)
      })
    }

    if (prefersReducedMotion || !hero) {
      return () => observer?.disconnect()
    }

    function updateHeroParallax() {
      if (animationFrame) return
      animationFrame = window.requestAnimationFrame(() => {
        animationFrame = 0
        hero.style.setProperty('--hero-parallax', `${Math.min(window.scrollY * 0.08, 52)}px`)
      })
    }

    window.addEventListener('scroll', updateHeroParallax, { passive: true })
    updateHeroParallax()

    return () => {
      observer?.disconnect()
      window.removeEventListener('scroll', updateHeroParallax)
      window.cancelAnimationFrame(animationFrame)
    }
  }, [])

  return (
    <div className="app">
      <Navbar />
      <Hero />
      <About />
      <Rooms />
      <Packages />
      <Dining />
      <Amenities />
      <FAQ />
      <Gallery />
      <Contact />
      <Booking />
      <Footer />
    </div>
  )
}

function App() {
  const isAdminRoute = window.location.pathname === '/admin' || window.location.pathname.startsWith('/admin/')
  return isAdminRoute ? <AdminApp /> : <PublicSite />
}

export default App
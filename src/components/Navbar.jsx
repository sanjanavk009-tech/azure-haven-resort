
import { useEffect, useState } from 'react'
import { useLanguage } from '../i18n'

function Navbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [isScrolled, setIsScrolled] = useState(false)
  const { language, setLanguage, t } = useLanguage()

  const navLinks = [
    { href: '#about', label: t('nav.retreat') },
    { href: '#rooms', label: t('nav.stay') },
    { href: '#packages', label: t('nav.experiences') },
    { href: '#gallery', label: t('nav.gallery') },
    { href: '#contact', label: t('nav.findUs') }
  ]

  useEffect(() => {
    function updateScrollState() {
      setIsScrolled(window.scrollY > 24)
    }

    updateScrollState()
    window.addEventListener('scroll', updateScrollState, { passive: true })
    return () => window.removeEventListener('scroll', updateScrollState)
  }, [])

  function handleLinkClick() {
    setIsMenuOpen(false)
  }

  function toggleMenu() {
    setIsMenuOpen((previous) => !previous)
  }

  return (
    <nav className={`navbar${isScrolled ? ' navbar-scrolled' : ''}`} aria-label={t('nav.label')}>
      <a
        href="#home"
        className="logo"
        onClick={handleLinkClick}
        aria-label={t('nav.home')}
      >
        <span className="logo-mark" aria-hidden="true">
          R<span>R</span>
        </span>

        <span className="logo-type">
          <span className="logo-name">Royal Rock Retreat</span>
          <small>MAGADI · KARNATAKA</small>
        </span>
      </a>

      <button
        className={`hamburger ${isMenuOpen ? 'open' : ''}`}
        onClick={toggleMenu}
        aria-label={isMenuOpen ? t('nav.closeMenu') : t('nav.openMenu')}
        aria-expanded={isMenuOpen}
        aria-controls="primary-navigation"
        type="button"
      >
        <span />
        <span />
        <span />
      </button>

      <div
        id="primary-navigation"
        className={`nav-links ${isMenuOpen ? 'open' : ''}`}
      >
        {navLinks.map((link) => (
          <a
            key={link.href}
            href={link.href}
            onClick={handleLinkClick}
          >
            {link.label}
          </a>
        ))}

        <label className="language-picker">
          <span>{t('nav.language')}</span>
          <select value={language} onChange={(event) => setLanguage(event.target.value)} aria-label={t('nav.language')}>
            <option value="en">English</option>
            <option value="kn">ಕನ್ನಡ</option>
            <option value="hi">हिन्दी</option>
          </select>
        </label>

        <a
          className="nav-book"
          href="#booking"
          onClick={handleLinkClick}
        >
          {t('nav.planStay')} <span aria-hidden="true">↗</span>
        </a>
      </div>
    </nav>
  )
}

export default Navbar

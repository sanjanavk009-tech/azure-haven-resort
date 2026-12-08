import { useState } from 'react'
import { CUSTOMER_TOKEN_KEY } from '../auth/customerSession'

function Navbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const isCustomerSignedIn = Boolean(sessionStorage.getItem(CUSTOMER_TOKEN_KEY))

  const navLinks = [
    { href: '#about', label: 'The retreat' },
    { href: '#rooms', label: 'Stay' },
    { href: '#packages', label: 'Experiences' },
    { href: '#gallery', label: 'Gallery' },
    { href: '#contact', label: 'Find us' }
  ]

  function handleLinkClick() {
    setIsMenuOpen(false)
  }

  function toggleMenu() {
    setIsMenuOpen(!isMenuOpen)
  }

  return (
    <nav className="navbar" aria-label="Main navigation">
      <a href="#home" className="logo" onClick={handleLinkClick}>
        <span className="logo-mark" aria-hidden="true">R<span>R</span></span>
        <span className="logo-type">Royal Rock <small>RETREAT · MAGADI</small></span>
      </a>

      <button
        className={`hamburger ${isMenuOpen ? 'open' : ''}`}
        onClick={toggleMenu}
        aria-label={isMenuOpen ? 'Close menu' : 'Open menu'}
        aria-expanded={isMenuOpen}
        type="button"
      >
        <span></span>
        <span></span>
        <span></span>
      </button>

      <div className={`nav-links ${isMenuOpen ? 'open' : ''}`}>
        {navLinks.map((link) => (
          <a
            key={link.href}
            href={link.href}
            onClick={handleLinkClick}
          >
            {link.label}
          </a>
        ))}
        <a href={isCustomerSignedIn ? '/account' : '/login'} onClick={handleLinkClick}>{isCustomerSignedIn ? 'My account' : 'Sign in'}</a>
        <a className="nav-book" href="#booking" onClick={handleLinkClick}>Plan your stay <span aria-hidden="true">↗</span></a>
      </div>
    </nav>
  )
}

export default Navbar
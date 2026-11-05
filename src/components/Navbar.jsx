import { useState } from 'react'

function Navbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false)

  const navLinks = [
    { href: '#home', label: 'Home' },
    { href: '#about', label: 'About' },
    { href: '#rooms', label: 'Accommodation' },
    { href: '#amenities', label: 'Activities' },
    { href: '#dining', label: 'Dining' },
    { href: '#gallery', label: 'Gallery' },
    { href: '#booking', label: 'Booking' },
    { href: '#contact', label: 'Contact' }
  ]

  function handleLinkClick() {
    setIsMenuOpen(false)
  }

  function toggleMenu() {
    setIsMenuOpen(!isMenuOpen)
  }

  return (
    <nav className="navbar" role="navigation" aria-label="Main navigation">
      <a href="#home" className="logo" onClick={handleLinkClick}>
        Royal Rock Retreat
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
      </div>
    </nav>
  )
}

export default Navbar
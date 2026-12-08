import { useState } from 'react'

const roomOptions = [
  'Cave Room (2 Beds)',
  'Cave Room (Single)',
  'Deluxe Room',
  'Normal Room (3 Guests)',
  'Normal Room (4 Guests)',
  'Private Pool Room',
  'Thoti Mane Room',
  'Tent House'
]

function Hero() {
  const [search, setSearch] = useState({ checkIn: '', checkOut: '', adults: '2', children: '0', room: roomOptions[0] })
  const today = new Date().toLocaleDateString('en-CA')

  function handleSearch(event) {
    event.preventDefault()
    window.dispatchEvent(new CustomEvent('resort-availability-search', { detail: search }))
    document.getElementById('booking')?.scrollIntoView({ behavior: 'smooth' })
  }

  return (
    <section id="home" className="hero-section">
      <div className="hero-shade" />
      <div className="hero-inner">
        <div className="hero-content">
          <p className="eyebrow hero-eyebrow"><span /> A QUIETER SIDE OF KARNATAKA</p>
          <h1>Find your way<br />back to <em>nature.</em></h1>
          <p className="hero-description">A considered escape in Magadi, where days unfold between open skies, restorative stays, and time well spent together.</p>
          <div className="hero-actions">
            <a className="button button-light" href="#booking">Check availability <span aria-hidden="true">↗</span></a>
            <a className="hero-text-link" href="#packages">Explore experiences <span aria-hidden="true">↓</span></a>
          </div>
        </div>
        <p className="hero-caption"><span>ILLUSTRATIVE LANDSCAPE</span> &nbsp;·&nbsp; MAGADI, KARNATAKA</p>
      </div>
      <form className="hero-search" onSubmit={handleSearch} aria-label="Start an availability enquiry">
        <label className="hero-search-field">
          <span>ARRIVAL</span>
          <input type="date" aria-label="Check-in date" min={today} value={search.checkIn} required onChange={(event) => setSearch({ ...search, checkIn: event.target.value, checkOut: '' })} />
        </label>
        <label className="hero-search-field">
          <span>DEPARTURE</span>
          <input type="date" aria-label="Check-out date" min={search.checkIn ? new Date(new Date(search.checkIn).getTime() + 86400000).toLocaleDateString('en-CA') : today} value={search.checkOut} required onChange={(event) => setSearch({ ...search, checkOut: event.target.value })} />
        </label>
        <label className="hero-search-field">
          <span>ADULTS</span>
          <select aria-label="Number of adults" value={search.adults} onChange={(event) => setSearch({ ...search, adults: event.target.value })}>
            {[1, 2, 3, 4, 5, 6].map((count) => <option key={count} value={count}>{count} {count === 1 ? 'adult' : 'adults'}</option>)}
          </select>
        </label>
        <label className="hero-search-field">
          <span>CHILDREN</span>
          <select aria-label="Number of children" value={search.children} onChange={(event) => setSearch({ ...search, children: event.target.value })}>
            {[0, 1, 2, 3, 4].map((count) => <option key={count} value={count}>{count} {count === 1 ? 'child' : 'children'}</option>)}
          </select>
        </label>
        <label className="hero-search-field hero-room-field">
          <span>PREFERRED STAY</span>
          <select aria-label="Preferred accommodation" value={search.room} onChange={(event) => setSearch({ ...search, room: event.target.value })}>
            {roomOptions.map((room) => <option key={room}>{room}</option>)}
          </select>
        </label>
        <button className="hero-search-submit" type="submit" aria-label="Check availability">Check dates <span aria-hidden="true">↗</span></button>
      </form>
    </section>
  )
}

export default Hero
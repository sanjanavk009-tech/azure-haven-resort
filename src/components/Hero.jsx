import { useState } from 'react'
import { API_BASE_URL } from '../lib/api'
import { useLanguage } from '../i18n'

const roomOptions = [
  { value: 'Cave Room (2 Beds)', label: 'rooms.caveTwo.name' },
  { value: 'Cave Room (Single)', label: 'rooms.caveSingle.name' },
  { value: 'Deluxe Room', label: 'rooms.deluxe.name' },
  { value: 'Normal Room (3 Guests)', label: 'rooms.normalThree.name' },
  { value: 'Normal Room (4 Guests)', label: 'rooms.normalFour.name' },
  { value: 'Private Pool Room', label: 'rooms.privatePool.name' },
  { value: 'Thoti Mane Room', label: 'rooms.thotiMane.name' },
  { value: 'Tent House', label: 'rooms.tentHouse.name' }
]

function Hero() {
  const { t } = useLanguage()
  const [search, setSearch] = useState({ checkIn: '', checkOut: '', adults: '2', children: '0', room: roomOptions[0].value })
  const [isChecking, setIsChecking] = useState(false)
  const today = new Date().toLocaleDateString('en-CA')

  async function handleSearch(event) {
    event.preventDefault()
    setIsChecking(true)
    let availability
    try {
      const response = await fetch(`${API_BASE_URL}/api/check-availability`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          checkIn: search.checkIn,
          checkOut: search.checkOut,
          room: search.room
        })
      })
      const contentType = response.headers.get('content-type') || ''
      if (!contentType.includes('application/json')) {
        throw new Error('Availability service returned an invalid response.')
      }
      const result = await response.json()
      if (!response.ok || !result.success) {
        const error = new Error(result.message || 'Unable to check availability.')
        error.code = result.code
        throw error
      }
      availability = {
        available: result.available,
        availableRooms: result.availableRooms,
        inventoryConfigured: result.inventoryConfigured
      }
    } catch (error) {
      const inventoryConfigured = error.code !== 'ROOM_INVENTORY_UNCONFIGURED'
      availability = {
        available: false,
        availableRooms: null,
        inventoryConfigured,
        failed: inventoryConfigured
      }
    } finally {
      setIsChecking(false)
    }

    window.dispatchEvent(new CustomEvent('resort-availability-search', {
      detail: { ...search, availability }
    }))
    document.getElementById('booking')?.scrollIntoView({ behavior: 'smooth' })
  }

  return (
    <section id="home" className="hero-section" style={{ '--hero-photo': "url('/images/hero/resort-hero.jpg')" }}>
      <div className="hero-shade" />
      <div className="hero-inner">
        <div className="hero-content">
          <p className="eyebrow hero-eyebrow"><span /> {t('hero.eyebrow')}</p>
          <h1>{t('hero.titleFirst')}<br />{t('hero.titleSecond')} <em>{t('hero.titleEmphasis')}</em></h1>
          <p className="hero-description">{t('hero.description')}</p>
          <div className="hero-actions">
            <a className="button button-light" href="#booking">{t('hero.checkAvailability')} <span aria-hidden="true">↗</span></a>
            <a className="hero-text-link" href="#packages">{t('hero.explore')} <span aria-hidden="true">↓</span></a>
          </div>
        </div>
        <p className="hero-caption"><span>{t('hero.imageNotice')}</span></p>
      </div>
      <form className="hero-search" onSubmit={handleSearch} aria-label={t('hero.searchLabel')}>
        <label className="hero-search-field">
          <span>{t('hero.arrival')}</span>
          <input type="date" aria-label={t('hero.checkInLabel')} min={today} value={search.checkIn} required onChange={(event) => setSearch({ ...search, checkIn: event.target.value, checkOut: '' })} />
        </label>
        <label className="hero-search-field">
          <span>{t('hero.departure')}</span>
          <input type="date" aria-label={t('hero.checkOutLabel')} min={search.checkIn ? new Date(new Date(search.checkIn).getTime() + 86400000).toLocaleDateString('en-CA') : today} value={search.checkOut} required onChange={(event) => setSearch({ ...search, checkOut: event.target.value })} />
        </label>
        <label className="hero-search-field">
          <span>{t('hero.adults')}</span>
          <select aria-label={t('hero.adultsLabel')} value={search.adults} onChange={(event) => setSearch({ ...search, adults: event.target.value })}>
            {[1, 2, 3, 4, 5, 6].map((count) => <option key={count} value={count}>{count} {t(count === 1 ? 'booking.adult' : 'booking.adultsCount')}</option>)}
          </select>
        </label>
        <label className="hero-search-field">
          <span>{t('hero.children')}</span>
          <select aria-label={t('hero.childrenLabel')} value={search.children} onChange={(event) => setSearch({ ...search, children: event.target.value })}>
            {[0, 1, 2, 3, 4].map((count) => <option key={count} value={count}>{count} {t(count === 1 ? 'booking.child' : 'booking.childrenCount')}</option>)}
          </select>
        </label>
        <label className="hero-search-field hero-room-field">
          <span>{t('hero.preferredStay')}</span>
          <select aria-label={t('hero.roomLabel')} value={search.room} onChange={(event) => setSearch({ ...search, room: event.target.value })}>
            {roomOptions.map((room) => <option key={room.value} value={room.value}>{t(room.label)}</option>)}
          </select>
        </label>
        <button className="hero-search-submit" type="submit" aria-label={t('hero.checkAvailability')} disabled={isChecking}>{isChecking ? t('hero.checking') : t('hero.checkDates')} <span aria-hidden="true">↗</span></button>
      </form>
    </section>
  )
}

export default Hero
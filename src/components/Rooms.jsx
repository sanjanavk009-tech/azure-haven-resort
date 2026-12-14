import { useEffect, useState } from 'react'
import { useLanguage } from '../i18n'
import { ROOM_CAPACITIES } from '../roomCapacities'
import ResortImage from './ResortImage'

const rooms = [
  {
    nameKey: 'rooms.caveTwo.name',
    descriptionKey: 'rooms.caveTwo.description',
    bookingName: 'Cave Room (2 Beds)',
    categoryKey: 'rooms.category.cave',
    image: '/images/rooms/cave-room-two-beds.jpg',
    imageFallback: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=1200&q=85',
    secondImage: '/images/rooms/cave-room-two-beds-detail.jpg',
    secondImageFallback: 'https://images.unsplash.com/photo-1611892440504-42a792e24d32?auto=format&fit=crop&w=1000&q=85'
  },
  {
    nameKey: 'rooms.privatePool.name',
    descriptionKey: 'rooms.privatePool.description',
    bookingName: 'Private Pool Room',
    categoryKey: 'rooms.category.privatePool',
    image: '/images/rooms/private-pool-room.jpg',
    imageFallback: 'https://images.unsplash.com/photo-1575429198097-0414ec08e8cd?auto=format&fit=crop&w=1200&q=85',
    secondImage: '/images/rooms/private-pool-room-detail.jpg',
    secondImageFallback: 'https://images.unsplash.com/photo-1576013551627-0cc20b96c2a7?auto=format&fit=crop&w=1000&q=85'
  },
  {
    nameKey: 'rooms.deluxe.name',
    descriptionKey: 'rooms.deluxe.description',
    bookingName: 'Deluxe Room',
    categoryKey: 'rooms.category.deluxe',
    image: '/images/rooms/deluxe-room.jpg',
    imageFallback: 'https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=1200&q=85',
    secondImage: '/images/rooms/deluxe-room-detail.jpg',
    secondImageFallback: 'https://images.unsplash.com/photo-1566665797739-1674de7a421a?auto=format&fit=crop&w=1000&q=85'
  },
  {
    nameKey: 'rooms.caveSingle.name',
    descriptionKey: 'rooms.caveSingle.description',
    bookingName: 'Cave Room (Single)',
    categoryKey: 'rooms.category.cave',
    image: '/images/rooms/cave-room-single.jpg',
    imageFallback: 'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?auto=format&fit=crop&w=1200&q=85',
    secondImage: '/images/rooms/cave-room-single-detail.jpg',
    secondImageFallback: 'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=1000&q=85'
  },
  {
    nameKey: 'rooms.normalThree.name',
    descriptionKey: 'rooms.normalThree.description',
    bookingName: 'Normal Room (3 Guests)',
    categoryKey: 'rooms.category.rooms',
    image: '/images/rooms/normal-room-three-guests.jpg',
    imageFallback: 'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=1200&q=85',
    secondImage: '/images/rooms/normal-room-three-guests-detail.jpg',
    secondImageFallback: 'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=1000&q=85'
  },
  {
    nameKey: 'rooms.normalFour.name',
    descriptionKey: 'rooms.normalFour.description',
    bookingName: 'Normal Room (4 Guests)',
    categoryKey: 'rooms.category.rooms',
    image: '/images/rooms/normal-room-four-guests.jpg',
    imageFallback: 'https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=1200&q=85',
    secondImage: '/images/rooms/normal-room-four-guests-detail.jpg',
    secondImageFallback: 'https://images.unsplash.com/photo-1566665797739-1674de7a421a?auto=format&fit=crop&w=1000&q=85'
  },
  {
    nameKey: 'rooms.thotiMane.name',
    descriptionKey: 'rooms.thotiMane.description',
    bookingName: 'Thoti Mane Room',
    categoryKey: 'rooms.category.thotiMane',
    image: '/images/rooms/thoti-mane-room.jpg',
    imageFallback: 'https://images.unsplash.com/photo-1578683010236-d716f9a3f461?auto=format&fit=crop&w=1200&q=85',
    secondImage: '/images/rooms/thoti-mane-room-detail.jpg',
    secondImageFallback: 'https://images.unsplash.com/photo-1470770841072-f978cf4d019e?auto=format&fit=crop&w=1000&q=85'
  },
  {
    nameKey: 'rooms.tentHouse.name',
    descriptionKey: 'rooms.tentHouse.description',
    bookingName: 'Tent House',
    categoryKey: 'rooms.category.tentHouse',
    image: '/images/rooms/tent-house.jpg',
    imageFallback: 'https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?auto=format&fit=crop&w=1200&q=85',
    secondImage: '/images/rooms/tent-house-detail.jpg',
    secondImageFallback: 'https://images.unsplash.com/photo-1470770841072-f978cf4d019e?auto=format&fit=crop&w=1000&q=85'
  }
]

function Rooms() {
  const { t } = useLanguage()
  const [activeRoom, setActiveRoom] = useState(null)

  useEffect(() => {
    if (!activeRoom) return undefined
    function closeOnEscape(event) {
      if (event.key === 'Escape') setActiveRoom(null)
    }
    window.addEventListener('keydown', closeOnEscape)
    return () => window.removeEventListener('keydown', closeOnEscape)
  }, [activeRoom])

  function enquire(room) {
    window.dispatchEvent(new CustomEvent('resort-room-select', { detail: room.bookingName }))
    setActiveRoom(null)
    document.getElementById('booking')?.scrollIntoView({ behavior: 'smooth' })
  }

  const activeRoomCapacity = activeRoom ? ROOM_CAPACITIES[activeRoom.bookingName] : null

  return (
    <section id="rooms" className="rooms-section">
      <div className="section-heading rooms-heading">
      <p className="eyebrow">{t('rooms.eyebrow')}</p>
      <h2>{t('rooms.title')}</h2>
      <p>{t('rooms.intro')}</p>
      </div>
      <div className="rooms-container">
        {rooms.map((room, index) => {
          const capacity = ROOM_CAPACITIES[room.bookingName]
          return (
            <article className={`room-card room-card-${index + 1}`} key={room.bookingName}>
              <button type="button" className="room-image-button" onClick={() => setActiveRoom(room)} aria-label={t('rooms.detailsLabel', { name: t(room.nameKey) })}>
                <ResortImage src={room.image} fallbackSrc={room.imageFallback} alt={t('rooms.illustrativeAlt', { name: t(room.nameKey) })} loading="lazy" />
                <span className="room-category">{t(room.categoryKey)}</span>
                <span className="room-view-mark" aria-hidden="true">↗</span>
              </button>
              <div className="room-content">
                <h3>{t(room.nameKey)}</h3>
                {Number.isInteger(capacity) && <p className="room-capacity">{t('rooms.capacity', { count: capacity })}</p>}
                <p className="room-description">{t(room.descriptionKey)}</p>
                <div className="room-bottom">
                  <span className="room-price">{t('rooms.rates')}</span>
                  <button type="button" className="text-link" onClick={() => setActiveRoom(room)}>{t('rooms.viewDetails')} <span aria-hidden="true">↗</span></button>
                </div>
              </div>
            </article>
          )
        })}
      </div>
      <p className="rooms-note">{t('rooms.note')}</p>

      {activeRoom && (
        <div className="room-modal-backdrop" onClick={() => setActiveRoom(null)}>
          <section className="room-modal" role="dialog" aria-modal="true" aria-labelledby="room-modal-title" onClick={(event) => event.stopPropagation()}>
            <button type="button" className="room-modal-close" onClick={() => setActiveRoom(null)} aria-label={t('rooms.closeDetails')}>×</button>
            <div className="room-modal-gallery">
              <ResortImage src={activeRoom.image} fallbackSrc={activeRoom.imageFallback} alt={t('rooms.illustrativeAlt', { name: t(activeRoom.nameKey) })} />
              <ResortImage src={activeRoom.secondImage} fallbackSrc={activeRoom.secondImageFallback} alt={t('rooms.illustrativeAlt', { name: t(activeRoom.nameKey) })} />
            </div>
            <div className="room-modal-copy">
              <p className="eyebrow">{t(activeRoom.categoryKey)}</p>
              <h2 id="room-modal-title">{t(activeRoom.nameKey)}</h2>
              {Number.isInteger(activeRoomCapacity) && <p className="room-capacity">{t('rooms.capacity', { count: activeRoomCapacity })}</p>}
              <p>{t(activeRoom.descriptionKey)}</p>
              <p className="room-modal-note">{t('rooms.modalNote')}</p>
              <button type="button" className="button button-dark" onClick={() => enquire(activeRoom)}>{t('rooms.enquire')} <span aria-hidden="true">↗</span></button>
            </div>
          </section>
        </div>
      )}
    </section>
  )
}

export default Rooms
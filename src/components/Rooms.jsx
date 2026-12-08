import { useEffect, useState } from 'react'

const rooms = [
  {
    name: 'Cave Room · Two Beds',
    bookingName: 'Cave Room (2 Beds)',
    category: 'CAVE ROOM',
    capacity: 'Up to 4 guests',
    description: 'A distinctive cave-style stay with a two-bed configuration.',
    image: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=1200&q=85',
    secondImage: 'https://images.unsplash.com/photo-1611892440504-42a792e24d32?auto=format&fit=crop&w=1000&q=85',
    alt: 'Illustrative warm-toned guest room with a large bed'
  },
  {
    name: 'Private Pool Room',
    bookingName: 'Private Pool Room',
    category: 'PRIVATE POOL',
    description: 'A private-pool room is listed among the resort’s accommodation options. Ask the team for current details.',
    image: 'https://images.unsplash.com/photo-1575429198097-0414ec08e8cd?auto=format&fit=crop&w=1200&q=85',
    secondImage: 'https://images.unsplash.com/photo-1576013551627-0cc20b96c2a7?auto=format&fit=crop&w=1000&q=85',
    alt: 'Illustrative private pool beside a resort building'
  },
  {
    name: 'Deluxe Room',
    bookingName: 'Deluxe Room',
    category: 'DELUXE',
    capacity: 'Up to 8 guests',
    description: 'A spacious accommodation option listed for larger families and groups.',
    image: 'https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=1200&q=85',
    secondImage: 'https://images.unsplash.com/photo-1566665797739-1674de7a421a?auto=format&fit=crop&w=1000&q=85',
    alt: 'Illustrative guest room with soft natural light'
  },
  {
    name: 'Cave Room · Single',
    bookingName: 'Cave Room (Single)',
    category: 'CAVE ROOM',
    capacity: 'Up to 2 guests',
    description: 'A cave-style room with a single-bed configuration.',
    image: 'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?auto=format&fit=crop&w=1200&q=85',
    secondImage: 'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=1000&q=85',
    alt: 'Illustrative guest room with a view toward greenery'
  },
  {
    name: 'Normal Room · Three Guests',
    bookingName: 'Normal Room (3 Guests)',
    category: 'ROOMS',
    capacity: 'Up to 3 guests',
    description: 'A room option listed for up to three guests.',
    image: 'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=1200&q=85',
    secondImage: 'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=1000&q=85',
    alt: 'Illustrative neutral-toned bedroom'
  },
  {
    name: 'Normal Room · Four Guests',
    bookingName: 'Normal Room (4 Guests)',
    category: 'ROOMS',
    capacity: 'Up to 4 guests',
    description: 'A room option listed for up to four guests.',
    image: 'https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=1200&q=85',
    secondImage: 'https://images.unsplash.com/photo-1566665797739-1674de7a421a?auto=format&fit=crop&w=1000&q=85',
    alt: 'Illustrative guest room with soft natural light'
  },
  {
    name: 'Thoti Mane Room',
    bookingName: 'Thoti Mane Room',
    category: 'THOTI MANE',
    description: 'A traditional Thoti Mane-style room is listed. Contact the resort for current details.',
    image: 'https://images.unsplash.com/photo-1578683010236-d716f9a3f461?auto=format&fit=crop&w=1200&q=85',
    secondImage: 'https://images.unsplash.com/photo-1470770841072-f978cf4d019e?auto=format&fit=crop&w=1000&q=85',
    alt: 'Illustrative traditional-style accommodation'
  },
  {
    name: 'Tent House',
    bookingName: 'Tent House',
    category: 'TENT HOUSE',
    description: 'Tent house accommodation is listed. Contact the resort for current configurations.',
    image: 'https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?auto=format&fit=crop&w=1200&q=85',
    secondImage: 'https://images.unsplash.com/photo-1470770841072-f978cf4d019e?auto=format&fit=crop&w=1000&q=85',
    alt: 'Illustrative tent accommodation in a natural setting'
  }
]

function Rooms() {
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

  return (
    <section id="rooms" className="rooms-section">
      <div className="section-heading rooms-heading">
        <p className="eyebrow">A PLACE TO CALL YOUR OWN</p>
        <h2>Stay a little <em>differently.</em></h2>
        <p>From cave-style rooms to a tent house, discover a stay that suits the shape of your visit.</p>
      </div>
      <div className="rooms-container">
        {rooms.map((room, index) => (
          <article className={`room-card room-card-${index + 1}`} key={room.name}>
            <button type="button" className="room-image-button" onClick={() => setActiveRoom(room)} aria-label={`View details for ${room.name}`}>
              <img src={room.image} alt={room.alt} loading="lazy" />
              <span className="room-category">{room.category}</span>
              <span className="room-view-mark" aria-hidden="true">↗</span>
            </button>
            <div className="room-content">
              <h3>{room.name}</h3>
              {room.capacity && <p className="room-capacity">{room.capacity}</p>}
              <p className="room-description">{room.description}</p>
              <div className="room-bottom">
                <span className="room-price">Rates on enquiry</span>
                <button type="button" className="text-link" onClick={() => setActiveRoom(room)}>View details <span aria-hidden="true">↗</span></button>
              </div>
            </div>
          </article>
        ))}
      </div>
      <p className="rooms-note">Photography is illustrative, not a depiction of the resort. Please confirm room features, capacity, and current rates with the team.</p>

      {activeRoom && (
        <div className="room-modal-backdrop" onClick={() => setActiveRoom(null)}>
          <section className="room-modal" role="dialog" aria-modal="true" aria-labelledby="room-modal-title" onClick={(event) => event.stopPropagation()}>
            <button type="button" className="room-modal-close" onClick={() => setActiveRoom(null)} aria-label="Close room details">×</button>
            <div className="room-modal-gallery">
              <img src={activeRoom.image} alt={activeRoom.alt} />
              <img src={activeRoom.secondImage} alt={`Illustrative view of ${activeRoom.name}`} />
            </div>
            <div className="room-modal-copy">
              <p className="eyebrow">{activeRoom.category}</p>
              <h2 id="room-modal-title">{activeRoom.name}</h2>
              {activeRoom.capacity && <p className="room-capacity">{activeRoom.capacity}</p>}
              <p>{activeRoom.description}</p>
              <p className="room-modal-note">Room details and rates are confirmed directly by the resort.</p>
              <button type="button" className="button button-dark" onClick={() => enquire(activeRoom)}>Enquire about this stay <span aria-hidden="true">↗</span></button>
            </div>
          </section>
        </div>
      )}
    </section>
  )
}

export default Rooms
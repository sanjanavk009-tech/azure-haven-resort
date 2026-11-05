const rooms = [
  {
    name: 'Cave Room (2 Beds)',
    category: 'Cave Rooms',
    capacity: 'Up to 4 guests',
    description: 'Cave-style accommodation with two beds.',
    image: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=800&q=80',
    quantity: 1
  },
  {
    name: 'Cave Room (Single)',
    category: 'Cave Rooms',
    capacity: 'Up to 2 guests',
    description: 'Cave room with single bed configuration.',
    image: 'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?auto=format&fit=crop&w=800&q=80',
    quantity: 2
  },
  {
    name: 'Deluxe Room',
    category: 'Deluxe',
    capacity: 'Up to 8 guests',
    description: 'Spacious room for large families or groups.',
    image: 'https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=800&q=80',
    quantity: 1
  },
  {
    name: 'Normal Room (3 Guests)',
    category: 'Normal Rooms',
    capacity: 'Up to 3 guests',
    description: 'Standard room suitable for small families.',
    image: 'https://images.unsplash.com/photo-1611892440504-42a792e24d32?auto=format&fit=crop&w=800&q=80',
    quantity: 3
  },
  {
    name: 'Normal Room (4 Guests)',
    category: 'Normal Rooms',
    capacity: 'Up to 4 guests',
    description: 'Standard room suitable for families of four.',
    image: 'https://images.unsplash.com/photo-1566665797739-1674de7a421a?auto=format&fit=crop&w=800&q=80',
    quantity: 4
  },
  {
    name: 'Private Pool Room',
    category: 'Private Pool',
    capacity: 'To be confirmed',
    description: 'Room with pool access.',
    image: 'https://images.unsplash.com/photo-1584132967334-10e028bd69f7?auto=format&fit=crop&w=800&q=80',
    quantity: 3
  },
  {
    name: 'Thoti Mane Room',
    category: 'Thoti Mane',
    capacity: 'To be confirmed',
    description: 'Traditional Thoti Mane style room.',
    image: 'https://images.unsplash.com/photo-1578683010236-d716f9a3f461?auto=format&fit=crop&w=800&q=80',
    quantity: 3
  },
  {
    name: 'Tent House',
    category: 'Tent House',
    capacity: 'To be confirmed',
    description: 'Tent accommodation at the resort.',
    image: 'https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?auto=format&fit=crop&w=800&q=80',
    quantity: 'To be confirmed'
  }
]

function Rooms() {
  return (
    <section id="rooms" className="rooms-section">

      <div className="rooms-heading">
        <p className="section-label">STAY WITH US</p>

        <h2>
          Accommodation
        </h2>

        <p>
          Choose from our diverse range of rooms and unique accommodations – from cave rooms to private pool villas.
        </p>
      </div>

      <div className="rooms-container">

        {rooms.map((room) => (
          <div className="room-card" key={room.name}>

            <img
              src={room.image}
              alt={room.name}
              className="room-image"
            />

            <div className="room-content">

              <span className="room-category">{room.category}</span>
              <h3>{room.name}</h3>
              <p className="room-capacity">Capacity: {room.capacity}</p>
              <p className="room-quantity">Rooms available: {room.quantity}</p>
              <p className="room-description">
                {room.description}
              </p>

              <div className="room-bottom">

                <p className="room-price">
                  Enquire for pricing
                </p>

                <a href="#booking" className="room-button">
                  Enquire Now
                </a>

              </div>

            </div>

          </div>
        ))}

      </div>

    </section>
  )
}

export default Rooms
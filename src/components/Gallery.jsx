// Gallery images - Replace src URLs with actual resort photos when available
// Current images are placeholder images from Unsplash
const images = [
  {
    src: 'https://images.unsplash.com/photo-1564501049412-61c2a3083791?auto=format&fit=crop&w=1200&q=80',
    title: 'Resort Overview',
    category: 'THE RESORT'
  },
  {
    src: 'https://images.unsplash.com/photo-1602002418082-a4443e081dd1?auto=format&fit=crop&w=1200&q=80',
    title: 'Private Pool',
    category: 'ACCOMMODATION'
  },
  {
    src: 'https://images.unsplash.com/photo-1571003123894-1f0594d2b5d9?auto=format&fit=crop&w=1200&q=80',
    title: 'Cave Rooms',
    category: 'ACCOMMODATION'
  },
  {
    src: 'https://images.unsplash.com/photo-1515003197210-e0cd71810b5f?auto=format&fit=crop&w=1200&q=80',
    title: 'Fine Dining',
    category: 'DINING'
  },
  {
    src: 'https://images.unsplash.com/photo-1540541338287-41700207dee6?auto=format&fit=crop&w=1200&q=80',
    title: 'Swimming Pool',
    category: 'ACTIVITIES'
  },
  {
    src: 'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=1200&q=80',
    title: 'Room Interiors',
    category: 'ACCOMMODATION'
  },
  {
    src: 'https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?auto=format&fit=crop&w=1200&q=80',
    title: 'Tent House',
    category: 'ACCOMMODATION'
  },
  {
    src: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80',
    title: 'Lush Green Surroundings',
    category: 'THE RESORT'
  },
  {
    src: 'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?auto=format&fit=crop&w=1200&q=80',
    title: 'Luxury Stay',
    category: 'ACCOMMODATION'
  }
]

function Gallery() {
  return (
    <section className="gallery-section" id="gallery">
      <div className="gallery-heading">
        <p className="section-label">A GLIMPSE OF ROYAL ROCK RETREAT</p>

        <h2>Moments Worth Remembering</h2>

        <p>
          Discover the spaces, experiences and little details
          that make every stay special.
        </p>

        <p className="gallery-note">
          (Placeholder images - Actual resort photos coming soon)
        </p>
      </div>

      <div className="gallery-grid">
        {images.map((image) => (
          <div className="gallery-item" key={image.title}>
            <img
              src={image.src}
              alt={image.title}
            />

            <div className="gallery-overlay">
              <div>
                <span>{image.category}</span>
                <h3>{image.title}</h3>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}

export default Gallery
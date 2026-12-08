import { useEffect, useState } from 'react'

const images = [
  { src: 'https://images.unsplash.com/photo-1564501049412-61c2a3083791?auto=format&fit=crop&w=1400&q=85', title: 'A slower morning', category: 'Around the retreat', shape: 'gallery-tall' },
  { src: 'https://images.unsplash.com/photo-1602002418082-a4443e081dd1?auto=format&fit=crop&w=1200&q=85', title: 'A moment by the water', category: 'Around the retreat' },
  { src: 'https://images.unsplash.com/photo-1571003123894-1f0594d2b5d9?auto=format&fit=crop&w=1200&q=85', title: 'A room to unwind', category: 'Stays' },
  { src: 'https://images.unsplash.com/photo-1515003197210-e0cd71810b5f?auto=format&fit=crop&w=1200&q=85', title: 'Gather around the table', category: 'Dining' },
  { src: 'https://images.unsplash.com/photo-1540541338287-41700207dee6?auto=format&fit=crop&w=1200&q=85', title: 'A pause in the day', category: 'Around the retreat' },
  { src: 'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=1200&q=85', title: 'Considered details', category: 'Stays' }
]

const filters = ['All', 'Stays', 'Around the retreat', 'Dining']

function Gallery() {
  const [filter, setFilter] = useState('All')
  const [activeImage, setActiveImage] = useState(null)
  const visibleImages = filter === 'All' ? images : images.filter((image) => image.category === filter)

  useEffect(() => {
    if (!activeImage) return undefined
    function closeOnEscape(event) {
      if (event.key === 'Escape') setActiveImage(null)
    }
    window.addEventListener('keydown', closeOnEscape)
    return () => window.removeEventListener('keydown', closeOnEscape)
  }, [activeImage])

  return (
    <section className="gallery-section" id="gallery">
      <div className="gallery-heading">
        <div>
          <p className="eyebrow">A VISUAL MOODBOARD</p>
          <h2>Little moments, <em>well kept.</em></h2>
        </div>
        <div className="gallery-filters" role="group" aria-label="Filter gallery images">
          {filters.map((item) => (
            <button type="button" className={filter === item ? 'active' : ''} key={item} onClick={() => setFilter(item)} aria-pressed={filter === item}>{item}</button>
          ))}
        </div>
      </div>
      <div className="gallery-grid">
        {visibleImages.map((image) => (
          <button type="button" className={`gallery-item ${image.shape || ''}`} key={image.title} onClick={() => setActiveImage(image)} aria-label={`View image: ${image.title}`}>
            <img src={image.src} alt={`Illustrative resort mood: ${image.title}`} loading="lazy" />
            <span className="gallery-overlay"><small>{image.category}</small><strong>{image.title}</strong><i aria-hidden="true">↗</i></span>
          </button>
        ))}
      </div>
      <p className="gallery-note">These images are illustrative and are not photographs of Royal Rock Retreat. Resort photography can be added when available.</p>
      {activeImage && (
        <div className="lightbox-backdrop" role="presentation" onClick={() => setActiveImage(null)}>
          <div className="lightbox" role="dialog" aria-modal="true" aria-label={activeImage.title} onClick={(event) => event.stopPropagation()}>
            <button type="button" className="lightbox-close" onClick={() => setActiveImage(null)} aria-label="Close image">×</button>
            <img src={activeImage.src} alt={`Illustrative resort mood: ${activeImage.title}`} />
            <p>{activeImage.title} <span>· {activeImage.category}</span></p>
          </div>
        </div>
      )}
    </section>
  )
}

export default Gallery
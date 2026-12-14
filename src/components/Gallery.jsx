import { useEffect, useState } from 'react'
import { useLanguage } from '../i18n'
import ResortImage from './ResortImage'

const images = [
  { src: '/images/gallery/resort-morning.jpg', fallbackSrc: 'https://images.unsplash.com/photo-1564501049412-61c2a3083791?auto=format&fit=crop&w=1400&q=85', titleKey: 'gallery.slowerMorning', categoryKey: 'gallery.around', shape: 'gallery-tall' },
  { src: '/images/gallery/pool.jpg', fallbackSrc: 'https://images.unsplash.com/photo-1602002418082-a4443e081dd1?auto=format&fit=crop&w=1200&q=85', titleKey: 'gallery.waterMoment', categoryKey: 'gallery.around' },
  { src: '/images/gallery/accommodation.jpg', fallbackSrc: 'https://images.unsplash.com/photo-1571003123894-1f0594d2b5d9?auto=format&fit=crop&w=1200&q=85', titleKey: 'gallery.roomMoment', categoryKey: 'gallery.stays' },
  { src: '/images/gallery/dining.jpg', fallbackSrc: 'https://images.unsplash.com/photo-1515003197210-e0cd71810b5f?auto=format&fit=crop&w=1200&q=85', titleKey: 'gallery.tableMoment', categoryKey: 'gallery.dining' },
  { src: '/images/gallery/day-visit.jpg', fallbackSrc: 'https://images.unsplash.com/photo-1540541338287-41700207dee6?auto=format&fit=crop&w=1200&q=85', titleKey: 'gallery.dayMoment', categoryKey: 'gallery.around' },
  { src: '/images/gallery/room-details.jpg', fallbackSrc: 'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=1200&q=85', titleKey: 'gallery.detailsMoment', categoryKey: 'gallery.stays' }
]

const filters = [
  { value: 'all', labelKey: 'gallery.all' },
  { value: 'stays', categoryKey: 'gallery.stays', labelKey: 'gallery.stays' },
  { value: 'around', categoryKey: 'gallery.around', labelKey: 'gallery.around' },
  { value: 'dining', categoryKey: 'gallery.dining', labelKey: 'gallery.dining' }
]

function Gallery() {
  const { t } = useLanguage()
  const [filter, setFilter] = useState('all')
  const [activeImage, setActiveImage] = useState(null)
  const selectedFilter = filters.find((item) => item.value === filter)
  const visibleImages = filter === 'all' ? images : images.filter((image) => image.categoryKey === selectedFilter.categoryKey)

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
          <p className="eyebrow">{t('gallery.eyebrow')}</p>
          <h2>{t('gallery.title')}</h2>
        </div>
        <div className="gallery-filters" role="group" aria-label={t('gallery.filterLabel')}>
          {filters.map((item) => (
            <button type="button" className={filter === item.value ? 'active' : ''} key={item.value} onClick={() => setFilter(item.value)} aria-pressed={filter === item.value}>{t(item.labelKey)}</button>
          ))}
        </div>
      </div>
      <div className="gallery-grid">
        {visibleImages.map((image) => (
          <button type="button" className={`gallery-item ${image.shape || ''}`} key={image.titleKey} onClick={() => setActiveImage(image)} aria-label={t('gallery.imageLabel', { title: t(image.titleKey) })}>
            <ResortImage src={image.src} fallbackSrc={image.fallbackSrc} alt={t('gallery.illustrativeAlt', { title: t(image.titleKey) })} loading="lazy" />
            <span className="gallery-overlay"><small>{t(image.categoryKey)}</small><strong>{t(image.titleKey)}</strong><i aria-hidden="true">↗</i></span>
          </button>
        ))}
      </div>
      <p className="gallery-note">{t('gallery.note')}</p>
      {activeImage && (
        <div className="lightbox-backdrop" role="presentation" onClick={() => setActiveImage(null)}>
          <div className="lightbox" role="dialog" aria-modal="true" aria-label={t(activeImage.titleKey)} onClick={(event) => event.stopPropagation()}>
            <button type="button" className="lightbox-close" onClick={() => setActiveImage(null)} aria-label={t('gallery.closeImage')}>×</button>
            <ResortImage src={activeImage.src} fallbackSrc={activeImage.fallbackSrc} alt={t('gallery.illustrativeAlt', { title: t(activeImage.titleKey) })} />
            <p>{t(activeImage.titleKey)} <span>· {t(activeImage.categoryKey)}</span></p>
          </div>
        </div>
      )}
    </section>
  )
}

export default Gallery
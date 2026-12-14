import { useLanguage } from '../i18n'
import ResortImage from './ResortImage'

function Dining() {
  const { t } = useLanguage()
  const diningOptions = [
    {
      image: '/images/dining/restaurant.jpg',
      fallbackImage: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=800&q=80',
      titleKey: 'dining.restaurant',
      descriptionKey: 'dining.restaurantDescription',
      detailKey: 'dining.detailTogether'
    },
    {
      image: '/images/dining/buffet.jpg',
      fallbackImage: 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=800&q=80',
      titleKey: 'dining.buffet',
      descriptionKey: 'dining.buffetDescription',
      detailKey: 'dining.detailVariety'
    }
  ]

  return (
    <section id="dining" className="dining-section">
      <div className="dining-heading">
        <p className="eyebrow">{t('dining.eyebrow')}</p>
        <h2>{t('dining.title')}</h2>
        <p>{t('dining.intro')}</p>
      </div>

      <div className="dining-container">
        {diningOptions.map((option) => (
          <article className="dining-card" key={option.titleKey}>
            <div className="dining-image">
              <ResortImage src={option.image} fallbackSrc={option.fallbackImage} alt={t(option.titleKey)} loading="lazy" />
              <span className="dining-image-label">{t(option.detailKey)}</span>
            </div>
            <div className="dining-content">
              <h3>{t(option.titleKey)}</h3>
              <p>{t(option.descriptionKey)}</p>
            </div>
          </article>
        ))}
      </div>
      <p className="rooms-note">{t('dining.note')}</p>
    </section>
  )
}

export default Dining
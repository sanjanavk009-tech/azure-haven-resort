import { useLanguage } from '../i18n'
import ResortImage from './ResortImage'

const stories = [
  {
    className: 'facility-water',
    titleKey: 'facilities.pool',
    descriptionKey: 'facilities.poolDescription',
    related: [
      { titleKey: 'facilities.childrenPool', descriptionKey: 'facilities.childrenPoolDescription' },
      { titleKey: 'facilities.rainDance', descriptionKey: 'facilities.rainDanceDescription' }
    ],
    image: '/images/facilities/swimming-pool.jpg',
    fallbackImage: 'https://images.unsplash.com/photo-1540541338287-41700207dee6?auto=format&fit=crop&w=1400&q=85'
  },
  {
    className: 'facility-activities',
    titleKey: 'facilities.zipLine',
    descriptionKey: 'facilities.zipLineDescription',
    related: [
      { titleKey: 'facilities.cycling', descriptionKey: 'facilities.cyclingDescription' },
      { titleKey: 'facilities.games', descriptionKey: 'facilities.gamesDescription' }
    ],
    image: '/images/facilities/activities.jpg',
    fallbackImage: 'https://images.unsplash.com/photo-1470770841072-f978cf4d019e?auto=format&fit=crop&w=1000&q=85'
  },
  {
    className: 'facility-gatherings',
    titleKey: 'facilities.partyHall',
    descriptionKey: 'facilities.partyHallDescription',
    related: [
      { titleKey: 'facilities.convention', descriptionKey: 'facilities.conventionDescription' }
    ],
    image: '/images/facilities/party-hall-convention.jpg',
    fallbackImage: 'https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=1000&q=85'
  }
]

function Amenities() {
  const { t } = useLanguage()

  return (
    <section className="amenities-section" id="amenities">
      <div className="amenities-heading">
        <p className="eyebrow">{t('facilities.eyebrow')}</p>
        <h2>{t('facilities.title')}</h2>
        <p>{t('facilities.intro')}</p>
      </div>

      <div className="amenities-showcase">
        {stories.map((story, index) => (
          <article className={`facility-feature ${story.className}`} key={story.titleKey}>
            <div className="facility-image">
              <ResortImage src={story.image} fallbackSrc={story.fallbackImage} alt={t('facilities.imageAlt', { name: t(story.titleKey) })} loading="lazy" />
              <span>{t('facilities.imageNotice')}</span>
            </div>
            <div className="facility-copy">
              <p className="eyebrow">{`0${index + 1}`}</p>
              <h3>{t(story.titleKey)}</h3>
              <p>{t(story.descriptionKey)}</p>
              <ul>
                {story.related.map((item) => (
                  <li key={item.titleKey}>
                    <strong>{t(item.titleKey)}</strong>
                    <span>{t(item.descriptionKey)}</span>
                  </li>
                ))}
              </ul>
            </div>
          </article>
        ))}
      </div>
      <div className="facility-parking">
        <span aria-hidden="true">↗</span>
        <div>
          <h3>{t('facilities.parking')}</h3>
          <p>{t('facilities.parkingDescription')}</p>
        </div>
      </div>
    </section>
  )
}

export default Amenities
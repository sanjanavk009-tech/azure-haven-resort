import { useLanguage } from '../i18n'
import ResortImage from './ResortImage'

const packages = [
  {
    number: '01',
    eyebrowKey: 'experiences.overnight',
    titleKey: 'experiences.stayTitle',
    descriptionKey: 'experiences.stayDescription',
    image: '/images/experiences/overnight-stay.jpg',
    fallbackImage: 'https://images.unsplash.com/photo-1611892440504-42a792e24d32?auto=format&fit=crop&w=1200&q=85',
    prompt: 'Stay enquiry'
  },
  {
    number: '02',
    eyebrowKey: 'experiences.dayAway',
    titleKey: 'experiences.dayTitle',
    descriptionKey: 'experiences.dayDescription',
    image: '/images/experiences/day-visit.jpg',
    fallbackImage: 'https://images.unsplash.com/photo-1540541338287-41700207dee6?auto=format&fit=crop&w=1200&q=85',
    prompt: 'Day visit enquiry'
  },
  {
    number: '03',
    eyebrowKey: 'experiences.gather',
    titleKey: 'experiences.eventTitle',
    descriptionKey: 'experiences.eventDescription',
    image: '/images/experiences/events.jpg',
    fallbackImage: 'https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=1200&q=85',
    prompt: 'Event enquiry'
  }
]

function Packages() {
  const { t } = useLanguage()

  function choosePackage(prompt) {
    window.dispatchEvent(new CustomEvent('resort-package-select', { detail: prompt }))
    document.getElementById('booking')?.scrollIntoView({ behavior: 'smooth' })
  }

  return (
    <section className="packages-section" id="packages">
      <div className="section-heading packages-heading">
        <p className="eyebrow">{t('experiences.eyebrow')}</p>
        <h2>{t('experiences.title')}</h2>
        <p>{t('experiences.intro')}</p>
      </div>
      <div className="packages-grid">
        {packages.map((item) => (
          <article className="package-card" key={item.number}>
            <div className="package-image-wrap">
              <ResortImage src={item.image} fallbackSrc={item.fallbackImage} alt={t(item.titleKey)} loading="lazy" />
              <span className="package-number">{item.number}</span>
            </div>
            <div className="package-copy">
              <p className="eyebrow">{t(item.eyebrowKey)}</p>
              <h3>{t(item.titleKey)}</h3>
              <p>{t(item.descriptionKey)}</p>
              <button type="button" className="text-link" onClick={() => choosePackage(item.prompt)}>
                {t('experiences.enquire')} <span aria-hidden="true">↗</span>
              </button>
            </div>
          </article>
        ))}
      </div>
      <p className="package-disclaimer">{t('experiences.note')}</p>
    </section>
  )
}

export default Packages
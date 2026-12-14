import { useLanguage } from '../i18n'
import ResortImage from './ResortImage'

function About() {
  const { t } = useLanguage()

  return (
    <section id="about" className="about-section story-section">
      <div className="story-image">
        <ResortImage src="/images/retreat/retreat-landscape.jpg" fallbackSrc="https://images.unsplash.com/photo-1470770841072-f978cf4d019e?auto=format&fit=crop&w=1400&q=85" alt={t('about.imageNotice')} loading="lazy" />
        <span className="image-note">{t('about.imageNotice')}</span>
      </div>
      <div className="story-copy">
        <p className="eyebrow">{t('about.eyebrow')}</p>
        <h2>{t('about.titleFirst')}<br /><em>{t('about.titleSecond')}</em></h2>
        <p>{t('about.description')}</p>
        <a className="text-link" href="#amenities">{t('about.discover')} <span aria-hidden="true">↗</span></a>
        <div className="story-footnote"><span>01</span><span>{t('about.location')}</span></div>
      </div>
    </section>
  )
}

export default About
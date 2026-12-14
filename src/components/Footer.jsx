// Configurable contact information from environment variables
const RESORT_NAME = import.meta.env.VITE_RESORT_NAME || 'Royal Rock Retreat'
const RESORT_PHONE = import.meta.env.VITE_RESORT_PHONE || '+91 98446 79511'
const RESORT_EMAIL = import.meta.env.VITE_RESORT_EMAIL || 'kumarkstejas@gmail.com'
const RESORT_LOCATION = import.meta.env.VITE_RESORT_LOCATION || 'Magadi, Karnataka, India'
const RESORT_MAP_URL = 'https://www.google.com/maps/place/12%C2%B056\'45.0%22N+77%C2%B015\'42.0%22E/@12.945845,77.2591025,17z/data=!3m1!4b1!4m4!3m3!8m2!3d12.945845!4d77.2616774'
const WHATSAPP_NUMBER = import.meta.env.VITE_WHATSAPP_NUMBER || '919844679511'

function Footer() {
  const { t } = useLanguage()

  return (
    <footer className="footer-section">
      <div className="footer-container">

        <div className="footer-brand">
          <a href="#home" className="footer-logo">{RESORT_NAME}<span>{t('about.location')}</span></a>
          <p>{t('footer.description')}</p>
        </div>

        <div className="footer-links">
          <h4>{t('footer.discover')}</h4>

          <a href="#about">{t('footer.about')}</a>
          <a href="#rooms">{t('footer.accommodation')}</a>
          <a href="#dining">{t('footer.dining')}</a>
          <a href="#amenities">{t('footer.activities')}</a>
          <a href="#gallery">{t('nav.gallery')}</a>
          <a href="#faq">{t('footer.faqs')}</a>
        </div>

        <div className="footer-links">
          <h4>{t('footer.planVisit')}</h4>

          <a href="#booking">{t('footer.sendEnquiry')}</a>
          <a href="#contact">{t('footer.contact')}</a>
        </div>

        <div className="footer-contact">
          <h4>{t('footer.contactTitle')}</h4>

          <a href={`tel:${RESORT_PHONE.replace(/\s/g, '')}`}>{RESORT_PHONE}</a>
          <a href={`mailto:${RESORT_EMAIL}`}>{RESORT_EMAIL}</a>
          <a href={`https://wa.me/${WHATSAPP_NUMBER}`} target="_blank" rel="noopener noreferrer">{t('contact.whatsapp')}</a>
          <a
            href={RESORT_MAP_URL}
            target="_blank"
            rel="noopener noreferrer"
          >
            {RESORT_LOCATION}
          </a>
        </div>

      </div>

      <div className="footer-bottom">
        <p>© {new Date().getFullYear()} {RESORT_NAME}</p>
        <a href="#home">{t('footer.backTop')}</a>
      </div>
    </footer>
  )
}

export default Footer
import { useLanguage } from '../i18n'

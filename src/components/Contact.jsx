// Configurable contact information from environment variables
const RESORT_NAME = import.meta.env.VITE_RESORT_NAME || 'Royal Rock Retreat'
const RESORT_PHONE = import.meta.env.VITE_RESORT_PHONE || '+91 98446 79511'
const RESORT_EMAIL = import.meta.env.VITE_RESORT_EMAIL || 'kumarkstejas@gmail.com'
const RESORT_LOCATION = import.meta.env.VITE_RESORT_LOCATION || 'Magadi, Karnataka, India'
const RESORT_MAP_URL = 'https://www.google.com/maps/place/12%C2%B056\'45.0%22N+77%C2%B015\'42.0%22E/@12.945845,77.2591025,17z/data=!3m1!4b1!4m4!3m3!8m2!3d12.945845!4d77.2616774'
const WHATSAPP_NUMBER = import.meta.env.VITE_WHATSAPP_NUMBER || '919844679511'

function Contact() {
  const { t } = useLanguage()

  return (
    <section className="contact-section" id="contact">
      <div className="contact-container">
        <div className="contact-content">
          <p className="eyebrow">{t('contact.eyebrow')}</p>
          <h2>{t('contact.title')}</h2>
          <p className="contact-description">{t('contact.description')}</p>
          <div className="contact-details">
            <div className="contact-item"><span className="contact-icon" aria-hidden="true">↗</span><div><span>{t('contact.location')}</span><a href={RESORT_MAP_URL} target="_blank" rel="noopener noreferrer" className="contact-link">{RESORT_LOCATION}</a></div></div>
            <div className="contact-item"><span className="contact-icon" aria-hidden="true">↗</span><div><span>{t('contact.call')}</span><a href={`tel:${RESORT_PHONE.replace(/\s/g, '')}`} className="contact-link">{RESORT_PHONE}</a></div></div>
            <div className="contact-item"><span className="contact-icon" aria-hidden="true">↗</span><div><span>{t('contact.email')}</span><a href={`mailto:${RESORT_EMAIL}`} className="contact-link">{RESORT_EMAIL}</a></div></div>
          </div>
          <div className="contact-actions">
            <a className="button button-dark" href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(t('contact.whatsappMessage', { name: RESORT_NAME }))}`} target="_blank" rel="noopener noreferrer">{t('contact.whatsapp')} <span aria-hidden="true">↗</span></a>
            <a className="contact-map-link" href={RESORT_MAP_URL} target="_blank" rel="noopener noreferrer">{t('contact.openMap')} <span aria-hidden="true">↗</span></a>
          </div>
        </div>
        <div className="contact-map">
          <iframe title={t('contact.mapTitle')} src="https://maps.google.com/maps?q=12.945845%2C77.2616774&z=14&output=embed" loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
          <div className="map-caption"><span className="map-pin" aria-hidden="true">●</span><div><strong>{RESORT_NAME}</strong><span>{RESORT_LOCATION}</span></div><a href={RESORT_MAP_URL} target="_blank" rel="noopener noreferrer" aria-label={t('contact.openGoogleMaps')}>↗</a></div>
        </div>
      </div>
    </section>
  )
}

export default Contact
import { useLanguage } from '../i18n'

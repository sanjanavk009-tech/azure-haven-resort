// Configurable contact information from environment variables
const RESORT_NAME = import.meta.env.VITE_RESORT_NAME || 'Royal Rock Retreat'
const RESORT_PHONE = import.meta.env.VITE_RESORT_PHONE || '+91 98446 79511'
const RESORT_EMAIL = import.meta.env.VITE_RESORT_EMAIL || 'kumarkstejas@gmail.com'
const RESORT_LOCATION = import.meta.env.VITE_RESORT_LOCATION || 'Magadi, Karnataka, India'
const RESORT_MAP_URL = 'https://www.google.com/maps/place/12%C2%B056\'45.0%22N+77%C2%B015\'42.0%22E/@12.945845,77.2591025,17z/data=!3m1!4b1!4m4!3m3!8m2!3d12.945845!4d77.2616774'

function Footer() {
  return (
    <footer className="footer-section">
      <div className="footer-container">

        <div className="footer-brand">
          <h2>{RESORT_NAME}</h2>

          <p>
            A premium nature resort in Magadi offering unique cave rooms,
            private pools, adventure activities, and unforgettable experiences.
          </p>
        </div>

        <div className="footer-links">
          <h4>EXPLORE</h4>

          <a href="#about">About</a>
          <a href="#rooms">Accommodation</a>
          <a href="#dining">Dining</a>
          <a href="#amenities">Activities</a>
          <a href="#gallery">Gallery</a>
        </div>

        <div className="footer-links">
          <h4>STAY WITH US</h4>

          <a href="#booking">Book Your Stay</a>
          <a href="#contact">Contact</a>
        </div>

        <div className="footer-contact">
          <h4>CONTACT</h4>

          <a href={`tel:${RESORT_PHONE.replace(/\s/g, '')}`}>{RESORT_PHONE}</a>
          <a href={`mailto:${RESORT_EMAIL}`}>{RESORT_EMAIL}</a>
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
        <p>© 2026 {RESORT_NAME}. All rights reserved.</p>

        <p>Designed & developed with care.</p>
      </div>
    </footer>
  )
}

export default Footer
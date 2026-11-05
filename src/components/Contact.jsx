// Configurable contact information from environment variables
const RESORT_NAME = import.meta.env.VITE_RESORT_NAME || 'Royal Rock Retreat'
const RESORT_PHONE = import.meta.env.VITE_RESORT_PHONE || '+91 98446 79511'
const RESORT_EMAIL = import.meta.env.VITE_RESORT_EMAIL || 'kumarkstejas@gmail.com'
const RESORT_LOCATION = import.meta.env.VITE_RESORT_LOCATION || 'Magadi, Karnataka, India'
const RESORT_MAP_URL = 'https://www.google.com/maps/place/12%C2%B056\'45.0%22N+77%C2%B015\'42.0%22E/@12.945845,77.2591025,17z/data=!3m1!4b1!4m4!3m3!8m2!3d12.945845!4d77.2616774'

function Contact() {
  return (
    <section className="contact-section" id="contact">
      <div className="contact-container">

        <div className="contact-content">
          <p className="section-label">GET IN TOUCH</p>

          <h2>Make Your Stay<br />Truly Special</h2>

          <p className="contact-description">
            Have a question about your stay, our rooms or
            experiences? We'd love to hear from you.
          </p>

          <div className="contact-details">

            <div className="contact-item">
              <div className="contact-icon">⌖</div>
              <div>
                <span>LOCATION</span>
                <a
                  href={RESORT_MAP_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="contact-link"
                >
                  {RESORT_LOCATION}
                </a>
              </div>
            </div>

            <div className="contact-item">
              <div className="contact-icon">✆</div>
              <div>
                <span>PHONE</span>
                <a href={`tel:${RESORT_PHONE.replace(/\s/g, '')}`} className="contact-link">
                  {RESORT_PHONE}
                </a>
              </div>
            </div>

            <div className="contact-item">
              <div className="contact-icon">✉</div>
              <div>
                <span>EMAIL</span>
                <a href={`mailto:${RESORT_EMAIL}`} className="contact-link">
                  {RESORT_EMAIL}
                </a>
              </div>
            </div>

          </div>
        </div>

        <div className="contact-card">
          <p className="contact-card-label">PLAN YOUR ESCAPE</p>

          <h3>We'd Love to<br />Welcome You</h3>

          <p>
            From peaceful mornings to unforgettable evenings,
            let {RESORT_NAME} be part of your next getaway.
          </p>

          <a href="#booking" className="contact-button">
            Plan Your Stay
          </a>
        </div>

      </div>
    </section>
  )
}

export default Contact
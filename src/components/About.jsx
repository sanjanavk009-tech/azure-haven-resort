function About() {
  return (
    <section id="about" className="about-section story-section">
      <div className="story-image">
        <img src="https://images.unsplash.com/photo-1470770841072-f978cf4d019e?auto=format&fit=crop&w=1400&q=85" alt="A quiet landscape beneath a wide open sky" loading="lazy" />
        <span className="image-note">A SENSE OF PLACE · MAGADI</span>
      </div>
      <div className="story-copy">
        <p className="eyebrow">A PLACE TO PAUSE</p>
        <h2>Room to breathe.<br /><em>Space to reconnect.</em></h2>
        <p>Set in Magadi, Royal Rock Retreat brings together distinctive stays, swimming pools, dining, and activities in one easygoing setting. Come for a change of pace, a gathering with your people, or simply a little more room for the day.</p>
        <a className="text-link" href="#amenities">Discover the retreat <span aria-hidden="true">↗</span></a>
        <div className="story-footnote"><span>01</span><span>MAGADI<br />KARNATAKA, INDIA</span></div>
      </div>
    </section>
  )
}

export default About
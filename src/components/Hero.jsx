function Hero() {
  return (
    <section id="home" className="hero-section">
      <div className="hero-content">

        <p className="small-title">
          WELCOME TO ROYAL ROCK RETREAT
        </p>

        <h1>
          Where Nature<br />
          Meets Luxury
        </h1>

        <p className="hero-description">
          Escape to Royal Rock Retreat in Magadi – discover unique cave rooms, private pool accommodations, swimming pools, adventure activities, and memorable dining experiences.
        </p>

        <button
  className="explore-button"
  onClick={() => {
    document.getElementById('rooms')?.scrollIntoView({
      behavior: 'smooth'
    })
  }}
>
  Explore Accommodation
</button>

      </div>
    </section>
  )
}

export default Hero
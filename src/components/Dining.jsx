function Dining() {
  const diningOptions = [
    {
      image: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=800&q=80',
      title: 'Restaurant',
      description: 'Our restaurant serves both vegetarian and non-vegetarian dishes.',
      icon: '🍽️'
    },
    {
      image: 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=800&q=80',
      title: 'Buffet System',
      description: 'Separate vegetarian and non-vegetarian buffet counters available.',
      icon: '🥗'
    }
  ]

  return (
    <section id="dining" className="dining-section">
      <div className="dining-heading">
        <p className="section-label">TASTE THE EXCELLENCE</p>
        <h2>Dining Experience</h2>
        <p>
          Enjoy our restaurant with separate vegetarian
          and non-vegetarian buffet options.
        </p>
      </div>

      <div className="dining-container">
        {diningOptions.map((option) => (
          <div className="dining-card" key={option.title}>
            <div className="dining-image">
              <img src={option.image} alt={option.title} />
              <div className="dining-icon">{option.icon}</div>
            </div>
            <div className="dining-content">
              <h3>{option.title}</h3>
              <p>{option.description}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}

export default Dining
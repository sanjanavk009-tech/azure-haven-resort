function Dining() {
  const diningOptions = [
    {
      image: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=800&q=80',
      title: 'Restaurant',
      description: 'A place to gather around a meal during your time at the retreat.',
      detail: 'DINE TOGETHER',
      alt: 'Illustrative restaurant dining room'
    },
    {
      image: 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=800&q=80',
      title: 'Buffet dining',
      description: 'Separate vegetarian and non-vegetarian buffet options are listed by the resort.',
      detail: 'A LITTLE OF EVERYTHING',
      alt: 'Illustrative buffet table set for a meal'
    }
  ]

  return (
    <section id="dining" className="dining-section">
      <div className="dining-heading">
        <p className="eyebrow">A PLACE AROUND THE TABLE</p>
        <h2>Good days make room for <em>good food.</em></h2>
        <p>Find your place at the table, with restaurant dining and buffet options at the retreat.</p>
      </div>

      <div className="dining-container">
        {diningOptions.map((option) => (
          <article className="dining-card" key={option.title}>
            <div className="dining-image">
              <img src={option.image} alt={option.alt} loading="lazy" />
              <span className="dining-image-label">{option.detail}</span>
            </div>
            <div className="dining-content">
              <h3>{option.title}</h3>
              <p>{option.description}</p>
            </div>
          </article>
        ))}
      </div>
      <p className="rooms-note">Dining imagery is illustrative. Please ask the resort about current menus and meal arrangements.</p>
    </section>
  )
}

export default Dining
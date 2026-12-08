const packages = [
  {
    number: '01',
    eyebrow: 'OVERNIGHT',
    title: 'A stay, your way',
    description: 'Explore the resort’s range of rooms and tell us what kind of stay you have in mind.',
    image: 'https://images.unsplash.com/photo-1611892440504-42a792e24d32?auto=format&fit=crop&w=1200&q=85',
    alt: 'Quiet, warmly lit guest-room interior',
    prompt: 'Stay enquiry'
  },
  {
    number: '02',
    eyebrow: 'A DAY AWAY',
    title: 'Make a day of it',
    description: 'Ask our team about a day visit, available activities, dining, and arrangements for your group.',
    image: 'https://images.unsplash.com/photo-1540541338287-41700207dee6?auto=format&fit=crop&w=1200&q=85',
    alt: 'Sunlit swimming pool surrounded by greenery',
    prompt: 'Day visit enquiry'
  },
  {
    number: '03',
    eyebrow: 'GATHER TOGETHER',
    title: 'A reason to celebrate',
    description: 'The resort lists a party hall and convention venue. Enquire with your date and gathering details.',
    image: 'https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=1200&q=85',
    alt: 'An intimate gathering space prepared for a celebration',
    prompt: 'Event enquiry'
  }
]

function Packages() {
  function choosePackage(prompt) {
    window.dispatchEvent(new CustomEvent('resort-package-select', { detail: prompt }))
    document.getElementById('booking')?.scrollIntoView({ behavior: 'smooth' })
  }

  return (
    <section className="packages-section" id="packages">
      <div className="section-heading packages-heading">
        <p className="eyebrow">A VISIT THAT FEELS LIKE YOURS</p>
        <h2>Find your kind of <em>escape.</em></h2>
        <p>Every visit is different. Share a few details and our team can help you explore the right arrangement.</p>
      </div>
      <div className="packages-grid">
        {packages.map((item) => (
          <article className="package-card" key={item.number}>
            <div className="package-image-wrap">
              <img src={item.image} alt={item.alt} loading="lazy" />
              <span className="package-number">{item.number}</span>
            </div>
            <div className="package-copy">
              <p className="eyebrow">{item.eyebrow}</p>
              <h3>{item.title}</h3>
              <p>{item.description}</p>
              <button type="button" className="text-link" onClick={() => choosePackage(item.prompt)}>
                Enquire about this <span aria-hidden="true">↗</span>
              </button>
            </div>
          </article>
        ))}
      </div>
      <p className="package-disclaimer">Package imagery is illustrative. Prices, inclusions, and availability are confirmed directly by the resort team.</p>
    </section>
  )
}

export default Packages
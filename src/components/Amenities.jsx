const activities = [
  {
    icon: '01',
    title: 'Swimming pool',
    description: 'A swimming pool is listed among the resort facilities.'
  },
  {
    icon: '02',
    title: "Children's pool",
    description: "A children's pool is listed among the resort facilities."
  },
  {
    icon: '03',
    title: 'Rain Dance',
    description: 'A rain dance area is listed among the resort facilities.'
  },
  {
    icon: '04',
    title: 'Party Hall',
    description: 'A party hall is listed for celebrations and gatherings.'
  },
  {
    icon: '05',
    title: 'Convention Venue',
    description: 'A convention venue is listed for events and gatherings.'
  },
  {
    icon: '06',
    title: 'Restaurant',
    description: 'Restaurant dining and vegetarian and non-vegetarian buffet options.'
  },
  {
    icon: '07',
    title: 'Zip Line',
    description: 'A zip line is listed among the resort activities.'
  },
  {
    icon: '08',
    title: 'Cycling',
    description: 'Enjoy cycling as part of the resort\'s recreational activities.'
  },
  {
    icon: '09',
    title: '25+ Games',
    description: 'The resort lists more than 25 indoor and outdoor games.'
  },
  {
    icon: '10',
    title: 'Large Parking',
    description: 'Ample parking space for all guests'
  },
  {
    icon: '11',
    title: 'Buffet System',
    description: 'Separate vegetarian and non-vegetarian buffet counters are listed.'
  }
]

function Amenities() {
  return (
    <section className="amenities-section" id="amenities">
      <div className="amenities-heading">
        <p className="eyebrow">A LITTLE OF EVERYTHING</p>
        <h2>Make space for <em>play.</em></h2>
        <p>Take a dip, get moving, or bring everyone together. These are the activities and facilities currently listed by the resort.</p>
      </div>

      <div className="amenities-grid">
        {activities.map((activity) => (
          <article className="amenity-card" key={activity.title}>
            <div className="amenity-icon">
              {activity.icon}
            </div>

            <h3>{activity.title}</h3>

            <p>{activity.description}</p>
          </article>
        ))}
      </div>
    </section>
  )
}

export default Amenities
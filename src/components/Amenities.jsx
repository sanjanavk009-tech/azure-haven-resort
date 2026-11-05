const activities = [
  {
    icon: '🏊',
    title: 'Large Swimming Pool',
    description: 'Spacious pool perfect for swimming and relaxation'
  },
  {
    icon: '👶',
    title: "Children's Pool",
    description: 'Safe and fun shallow pool for kids'
  },
  {
    icon: '💃',
    title: 'Rain Dance',
    description: 'Dance under the refreshing rain dance area'
  },
  {
    icon: '🎉',
    title: 'Party Hall',
    description: 'Small party hall for celebrations and gatherings'
  },
  {
    icon: '🎭',
    title: 'Convention Venue',
    description: 'Open-stage venue for events and gatherings'
  },
  {
    icon: '🍽️',
    title: 'Restaurant',
    description: 'Dining with vegetarian and non-vegetarian buffet'
  },
  {
    icon: '🔔',
    title: 'Zip Line',
    description: 'Thrilling zip line adventure for all ages'
  },
  {
    icon: '🚴',
    title: 'Cycling',
    description: 'Enjoy cycling as part of the resort\'s recreational activities.'
  },
  {
    icon: '🎮',
    title: '25+ Games',
    description: 'Indoor and outdoor games for endless fun'
  },
  {
    icon: '🅿️',
    title: 'Large Parking',
    description: 'Ample parking space for all guests'
  },
  {
    icon: '🍳',
    title: 'Buffet System',
    description: 'Separate vegetarian and non-vegetarian buffets'
  }
]

function Amenities() {
  return (
    <section className="amenities-section" id="amenities">
      <div className="amenities-heading">
        <p className="section-label">THE ROYAL ROCK EXPERIENCE</p>

        <h2>Activities &<br />Facilities</h2>

        <p>
          From thrilling adventure activities to relaxing poolside moments,
          we have something for everyone at Royal Rock Retreat.
        </p>
      </div>

      <div className="amenities-grid">
        {activities.map((activity) => (
          <div className="amenity-card" key={activity.title}>
            <div className="amenity-icon">
              {activity.icon}
            </div>

            <h3>{activity.title}</h3>

            <p>{activity.description}</p>
          </div>
        ))}
      </div>
    </section>
  )
}

export default Amenities
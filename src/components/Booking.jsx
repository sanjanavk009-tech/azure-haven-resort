import { useState } from 'react'

// Room options for the dropdown
const roomOptions = [
  'Cave Room (2 Beds) - Up to 4 guests',
  'Cave Room (Single) - Up to 2 guests',
  'Deluxe Room - Up to 8 guests',
  'Normal Room (3 Guests)',
  'Normal Room (4 Guests)',
  'Private Pool Room - Capacity to be confirmed',
  'Thoti Mane Room',
  'Tent House'
]

// WhatsApp number - use env variable or fallback (format: 919844679511 without +)
const WHATSAPP_NUMBER = import.meta.env.VITE_WHATSAPP_NUMBER || '919844679511'

function Booking() {
  const [enquiry, setEnquiry] = useState({
    checkIn: '',
    checkOut: '',
    guests: '',
    room: roomOptions[0],
    specialRequests: ''
  })

  const [customer, setCustomer] = useState({
    name: '',
    email: '',
    phone: ''
  })

  const [message, setMessage] = useState('')
  const [messageType, setMessageType] = useState('') // 'success' or 'error'
  const [errors, setErrors] = useState({})
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [showForm, setShowForm] = useState(false)

  // Get today's date in YYYY-MM-DD format for min date
  const today = new Date().toISOString().split('T')[0]

  // Handle enquiry form changes
  function handleChange(event) {
    const { name, value } = event.target
    setEnquiry({
      ...enquiry,
      [name]: value
    })
    // Clear related errors when user starts typing
    if (errors[name]) {
      setErrors({
        ...errors,
        [name]: ''
      })
    }
    // Reset check-out if check-in changes
    if (name === 'checkIn' && value) {
      setEnquiry(prev => ({
        ...prev,
        checkIn: value,
        checkOut: ''
      }))
    }
  }

  // Handle customer details changes
  function handleCustomerChange(event) {
    const { name, value } = event.target
    setCustomer({
      ...customer,
      [name]: value
    })
    // Clear related errors when user starts typing
    if (errors[name]) {
      setErrors({
        ...errors,
        [name]: ''
      })
    }
  }

  // Validate the main enquiry form
  function validateEnquiryForm() {
    const newErrors = {}
    const todayDate = new Date(today)
    todayDate.setHours(0, 0, 0, 0)

    // Check-in validation
    if (!enquiry.checkIn) {
      newErrors.checkIn = 'Please select a check-in date'
    } else {
      const checkInDate = new Date(enquiry.checkIn)
      checkInDate.setHours(0, 0, 0, 0)
      if (checkInDate < todayDate) {
        newErrors.checkIn = 'Check-in date cannot be in the past'
      }
    }

    // Check-out validation
    if (!enquiry.checkOut) {
      newErrors.checkOut = 'Please select a check-out date'
    } else if (enquiry.checkIn) {
      const checkInDate = new Date(enquiry.checkIn)
      const checkOutDate = new Date(enquiry.checkOut)
      checkInDate.setHours(0, 0, 0, 0)
      checkOutDate.setHours(0, 0, 0, 0)
      if (checkOutDate <= checkInDate) {
        newErrors.checkOut = 'Check-out must be after check-in'
      }
    }

    // Guests validation
    if (!enquiry.guests) {
      newErrors.guests = 'Please enter number of guests'
    } else if (Number(enquiry.guests) < 1) {
      newErrors.guests = 'At least 1 guest is required'
    }

    // Room validation
    if (!enquiry.room) {
      newErrors.room = 'Please select a room'
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  // Validate the customer form
  function validateCustomerForm() {
    const newErrors = {}

    // Name validation
    if (!customer.name.trim()) {
      newErrors.name = 'Please enter your name'
    } else if (customer.name.trim().length < 2) {
      newErrors.name = 'Name must be at least 2 characters'
    }

    // Email validation
    if (!customer.email.trim()) {
      newErrors.email = 'Please enter your email address'
    } else {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
      if (!emailRegex.test(customer.email)) {
        newErrors.email = 'Please enter a valid email address'
      }
    }

    // Phone validation - Indian mobile numbers
    if (!customer.phone.trim()) {
      newErrors.phone = 'Please enter your phone number'
    } else {
      // Trim and normalize the phone number
      const normalizedPhone = customer.phone.trim().replace(/\s+/g, '')

      // Remove +91 prefix if present to get the 10-digit number
      let numberPart = normalizedPhone
      if (normalizedPhone.startsWith('+91')) {
        numberPart = normalizedPhone.substring(3)
      }

      // Check if it's exactly 10 digits
      if (!/^\d{10}$/.test(numberPart)) {
        newErrors.phone = 'Please enter a valid 10-digit Indian mobile number.'
      } else {
        // Check if it starts with 6, 7, 8, or 9 (valid Indian mobile prefixes)
        const firstDigit = numberPart.charAt(0)
        if (!['6', '7', '8', '9'].includes(firstDigit)) {
          newErrors.phone = 'Please enter a valid 10-digit Indian mobile number.'
        }
      }
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  // Open the enquiry form
  function handleStartEnquiry(event) {
    event.preventDefault()
    setMessage('')
    setMessageType('')

    if (!validateEnquiryForm()) {
      return
    }

    setShowForm(true)
  }

  // Submit the enquiry
  async function handleSubmitEnquiry(event) {
    event.preventDefault()

    // Prevent duplicate submissions
    if (isSubmitting) {
      return
    }

    if (!validateCustomerForm()) {
      return
    }

    setIsSubmitting(true)
    setMessage('Submitting your enquiry...')
    setMessageType('')

    try {
      const response = await fetch(
        `${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/enquiries`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            checkIn: enquiry.checkIn,
            checkOut: enquiry.checkOut,
            guests: Number(enquiry.guests),
            room: enquiry.room,
            name: customer.name.trim(),
            email: customer.email.trim().toLowerCase(),
            phone: customer.phone.trim(),
            specialRequests: enquiry.specialRequests.trim()
          })
        }
      )

      // Check if response is valid JSON
      let data
      const contentType = response.headers.get('content-type')
      if (contentType && contentType.includes('application/json')) {
        data = await response.json()
      } else {
        throw new Error('Invalid server response')
      }

      if (data.success) {
        setMessage('Your enquiry has been submitted successfully! Our team will contact you shortly.')
        setMessageType('success')

        // Reset form
        setEnquiry({
          checkIn: '',
          checkOut: '',
          guests: '',
          room: roomOptions[0],
          specialRequests: ''
        })
        setCustomer({
          name: '',
          email: '',
          phone: ''
        })
        setShowForm(false)
      } else {
        setMessage(data.message || 'Unable to submit enquiry. Please try again.')
        setMessageType('error')
      }
    } catch (error) {
      console.error('Enquiry error:', error)
      setMessage('Unable to submit enquiry. Please try again or contact us directly via WhatsApp.')
      setMessageType('error')
    } finally {
      setIsSubmitting(false)
    }
  }

  // Open WhatsApp with pre-filled message including booking details
  function handleWhatsApp() {
    let message = `Hi Royal Rock Retreat, I'm interested in booking.`

    // Always include the selected room (including default)
    message += `\n\n📅 Booking Details:`
    message += `\n• Room: ${enquiry.room}`
    message += `\n• Check-in: ${enquiry.checkIn || 'Not specified'}`
    message += `\n• Check-out: ${enquiry.checkOut || 'Not specified'}`
    message += `\n• Guests: ${enquiry.guests || 'Not specified'}`

    // Include special requests if provided
    if (enquiry.specialRequests && enquiry.specialRequests.trim()) {
      message += `\n\n📝 Special Requests: ${enquiry.specialRequests.trim()}`
    }

    // Add customer details if available
    if (customer.name || customer.phone || customer.email) {
      message += `\n\n👤 My Details:`
      if (customer.name) message += `\n• Name: ${customer.name}`
      if (customer.phone) message += `\n• Phone: ${customer.phone}`
      if (customer.email) message += `\n• Email: ${customer.email}`
    }

    const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`
    window.open(whatsappUrl, '_blank')
  }

  return (
    <section id="booking" className="booking-section">
      {/* Heading */}
      <div className="booking-heading">
        <p className="section-label">
          PLAN YOUR STAY
        </p>
        <h2>
          Book Your Stay
        </h2>
        <p>
          Submit an enquiry and our team will get back to you with availability and pricing.
        </p>
      </div>

      {/* Main Enquiry Form */}
      <form className="booking-form" onSubmit={handleStartEnquiry}>
        <div className="booking-field">
          <label>Check-in</label>
          <input
            type="date"
            name="checkIn"
            value={enquiry.checkIn}
            onChange={handleChange}
            min={today}
            required
          />
          {errors.checkIn && <span className="field-error">{errors.checkIn}</span>}
        </div>

        <div className="booking-field">
          <label>Check-out</label>
          <input
            type="date"
            name="checkOut"
            value={enquiry.checkOut}
            onChange={handleChange}
            min={enquiry.checkIn ? new Date(new Date(enquiry.checkIn).getTime() + 86400000).toISOString().split('T')[0] : ''}
            required
          />
          {errors.checkOut && <span className="field-error">{errors.checkOut}</span>}
        </div>

        <div className="booking-field">
          <label>Number of Guests</label>
          <input
            type="number"
            name="guests"
            min="1"
            placeholder="Enter number of guests"
            value={enquiry.guests}
            onChange={handleChange}
            required
          />
          {errors.guests && <span className="field-error">{errors.guests}</span>}
        </div>

        <div className="booking-field">
          <label>Preferred Accommodation</label>
          <select
            name="room"
            value={enquiry.room}
            onChange={handleChange}
          >
            {roomOptions.map((room) => (
              <option key={room} value={room}>{room}</option>
            ))}
          </select>
          {errors.room && <span className="field-error">{errors.room}</span>}
        </div>

        <button type="submit">
          Continue with Enquiry
        </button>
      </form>

      {/* Message */}
      {message && (
        <p className={`booking-message ${messageType}`}>{message}</p>
      )}

      {/* WhatsApp Button */}
      <button
        type="button"
        className="whatsapp-button"
        onClick={handleWhatsApp}
      >
        <span className="whatsapp-icon">💬</span>
        Enquire via WhatsApp
      </button>

      {/* Customer Details Form - Shows after clicking Continue */}
      {showForm && (
        <div className="customer-booking-form">
          <h3>Your Contact Details</h3>
          <p className="form-subtitle">Please provide your contact information so we can reach you.</p>

          <div className="booking-field">
            <label>Full Name *</label>
            <input
              type="text"
              name="name"
              placeholder="Enter your full name"
              value={customer.name}
              onChange={handleCustomerChange}
              required
            />
            {errors.name && <span className="field-error">{errors.name}</span>}
          </div>

          <div className="booking-field">
            <label>Email Address *</label>
            <input
              type="email"
              name="email"
              placeholder="Enter your email"
              value={customer.email}
              onChange={handleCustomerChange}
              required
            />
            {errors.email && <span className="field-error">{errors.email}</span>}
          </div>

          <div className="booking-field">
            <label>Phone Number *</label>
            <input
              type="tel"
              name="phone"
              placeholder="Enter your phone number"
              value={customer.phone}
              onChange={handleCustomerChange}
              required
            />
            {errors.phone && <span className="field-error">{errors.phone}</span>}
          </div>

          <div className="booking-field">
            <label>Special Requests (Optional)</label>
            <textarea
              name="specialRequests"
              placeholder="Any special requests or requirements..."
              value={enquiry.specialRequests}
              onChange={handleChange}
              rows="3"
            />
          </div>

          <div className="form-note">
            <p><strong>Note:</strong> This is an enquiry only. Our team will contact you to confirm availability before any booking is finalized. No payment is required at this stage.</p>
          </div>

          <button
            type="button"
            onClick={handleSubmitEnquiry}
            disabled={isSubmitting}
            className={isSubmitting ? 'submitting' : ''}
          >
            {isSubmitting ? 'Submitting...' : 'Submit Enquiry'}
          </button>

          <button
            type="button"
            className="cancel-button"
            onClick={() => {
              setShowForm(false)
              setErrors({})
              setMessage('')
            }}
          >
            Cancel
          </button>
        </div>
      )}
    </section>
  )
}

export default Booking
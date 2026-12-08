import { useEffect, useState } from 'react'
import { API_BASE_URL } from '../lib/api'
import { CUSTOMER_TOKEN_KEY, PENDING_BOOKING_KEY } from '../auth/customerSession'

const roomOptions = [
  'To be discussed',
  'Cave Room (2 Beds)',
  'Cave Room (Single)',
  'Deluxe Room',
  'Normal Room (3 Guests)',
  'Normal Room (4 Guests)',
  'Private Pool Room',
  'Thoti Mane Room',
  'Tent House',
  'Day visit enquiry',
  'Event enquiry'
]

const initialEnquiry = {
  checkIn: '',
  checkOut: '',
  adults: '2',
  children: '0',
  room: roomOptions[0],
  enquiryType: 'Stay enquiry',
  specialRequests: ''
}

const WHATSAPP_NUMBER = import.meta.env.VITE_WHATSAPP_NUMBER || '919844679511'

function Booking() {
  const [enquiry, setEnquiry] = useState(initialEnquiry)
  const [customer, setCustomer] = useState({ name: '', email: '', phone: '' })
  const [step, setStep] = useState(1)
  const [message, setMessage] = useState('')
  const [messageType, setMessageType] = useState('')
  const [errors, setErrors] = useState({})
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)

  const today = new Date().toLocaleDateString('en-CA')
  const totalGuests = Number(enquiry.adults) + Number(enquiry.children)

  useEffect(() => {
    function receiveSearch(event) {
      setEnquiry((current) => ({ ...current, ...event.detail, enquiryType: 'Stay enquiry' }))
      setErrors({})
      setStep(1)
    }
    function receivePackage(event) {
      const room = event.detail === 'Day visit enquiry' ? 'Day visit enquiry' : event.detail === 'Event enquiry' ? 'Event enquiry' : 'To be discussed'
      setEnquiry((current) => ({ ...current, room, enquiryType: event.detail }))
      setErrors({})
      setStep(1)
    }
    function receiveRoom(event) {
      setEnquiry((current) => ({ ...current, room: event.detail, enquiryType: 'Stay enquiry' }))
      setErrors({})
      setStep(1)
    }
    window.addEventListener('resort-availability-search', receiveSearch)
    window.addEventListener('resort-package-select', receivePackage)
    window.addEventListener('resort-room-select', receiveRoom)
    return () => {
      window.removeEventListener('resort-availability-search', receiveSearch)
      window.removeEventListener('resort-package-select', receivePackage)
      window.removeEventListener('resort-room-select', receiveRoom)
    }
  }, [])

  function updateEnquiry(event) {
    const { name, value } = event.target
    setEnquiry((current) => ({ ...current, [name]: value }))
    setErrors((current) => ({ ...current, [name]: '' }))
    setMessage('')
  }

  function updateCustomer(event) {
    const { name, value } = event.target
    setCustomer((current) => ({ ...current, [name]: value }))
    setErrors((current) => ({ ...current, [name]: '' }))
  }

  function updateEnquiryType(event) {
    const { value } = event.target
    setEnquiry((current) => ({
      ...current,
      enquiryType: value,
      room: value === 'Day visit enquiry'
        ? 'Day visit enquiry'
        : value === 'Event enquiry'
          ? 'Event enquiry'
          : ['Day visit enquiry', 'Event enquiry'].includes(current.room)
            ? roomOptions[0]
            : current.room
    }))
    setErrors({})
    setMessage('')
  }

  function validateDates() {
    const nextErrors = {}
    if (!enquiry.checkIn) nextErrors.checkIn = 'Choose an arrival date.'
    if (!enquiry.checkOut) nextErrors.checkOut = 'Choose a departure date.'
    if (enquiry.checkIn && enquiry.checkOut && enquiry.checkOut <= enquiry.checkIn) {
      nextErrors.checkOut = 'Departure must be after arrival.'
    }
    if (totalGuests < 1) nextErrors.adults = 'At least one adult is required.'
    setErrors(nextErrors)
    return Object.keys(nextErrors).length === 0
  }

  function continueToDetails(event) {
    event.preventDefault()
    setMessage('')
    if (validateDates()) setStep(2)
  }

  function beginBookingRequest() {
    setMessage('')
    if (!validateDates()) return
    if (enquiry.enquiryType !== 'Stay enquiry') {
      setMessage('Day visits and events can be sent as a public enquiry. Booking requests are for overnight stays.')
      setMessageType('error')
      return
    }

    sessionStorage.setItem(PENDING_BOOKING_KEY, JSON.stringify({
      checkIn: enquiry.checkIn,
      checkOut: enquiry.checkOut,
      adults: Number(enquiry.adults),
      children: Number(enquiry.children),
      guests: totalGuests,
      room: enquiry.room,
      specialRequests: enquiry.specialRequests.trim()
    }))

    const destination = sessionStorage.getItem(CUSTOMER_TOKEN_KEY)
      ? '/booking/confirm'
      : `/login?returnTo=${encodeURIComponent('/booking/confirm')}`
    window.location.assign(destination)
  }

  function validateCustomer() {
    const nextErrors = {}
    if (!customer.name.trim() || customer.name.trim().length < 2) nextErrors.name = 'Enter your name (at least 2 characters).'
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customer.email.trim())) nextErrors.email = 'Enter a valid email address.'
    const normalizedPhone = customer.phone.trim().replace(/[\s()-]/g, '')
    const localPhone = normalizedPhone.startsWith('+91') ? normalizedPhone.slice(3) : normalizedPhone
    if (!/^[6-9]\d{9}$/.test(localPhone)) nextErrors.phone = 'Enter a valid 10-digit Indian mobile number.'
    setErrors(nextErrors)
    return Object.keys(nextErrors).length === 0
  }

  async function submitEnquiry(event) {
    event.preventDefault()
    if (isSubmitting || !validateCustomer()) return

    setIsSubmitting(true)
    setMessage('Sending your request…')
    setMessageType('pending')
    const requestNote = [
      `Enquiry type: ${enquiry.enquiryType}`,
      `Adults: ${enquiry.adults}`,
      `Children: ${enquiry.children}`,
      enquiry.specialRequests.trim()
    ].filter(Boolean).join('\n')

    try {
      const response = await fetch(`${API_BASE_URL}/api/enquiries`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          checkIn: enquiry.checkIn,
          checkOut: enquiry.checkOut,
          guests: totalGuests,
          room: enquiry.room,
          name: customer.name.trim(),
          email: customer.email.trim().toLowerCase(),
          phone: customer.phone.trim(),
          specialRequests: requestNote
        })
      })
      const contentType = response.headers.get('content-type') || ''
      if (!contentType.includes('application/json')) {
        throw new Error('The enquiry service did not return a valid response. Check that the backend is running and VITE_API_URL is correct.')
      }
      const data = await response.json()
      if (!response.ok || !data.success) throw new Error(data.message || 'Unable to send your enquiry. Please try again.')
      setSubmitted(true)
      setMessage('Your request has reached our team. We will contact you to confirm availability and pricing.')
      setMessageType('success')
    } catch (error) {
      const errorMessage = error instanceof TypeError
        ? 'We could not reach the enquiry service. Make sure the backend and MongoDB are running, or configure VITE_API_URL for your deployment.'
        : error.message || 'Unable to submit your request. Please try again or contact us on WhatsApp.'
      setMessage(errorMessage)
      setMessageType('error')
    } finally {
      setIsSubmitting(false)
    }
  }

  function enquireOnWhatsApp() {
    const messageText = [
      'Hello Royal Rock Retreat, I would like to enquire about a visit.',
      `Enquiry: ${enquiry.enquiryType}`,
      `Dates: ${enquiry.checkIn || 'To be discussed'} to ${enquiry.checkOut || 'To be discussed'}`,
      `Guests: ${enquiry.adults} adults, ${enquiry.children} children`,
      `Preferred option: ${enquiry.room}`,
      enquiry.specialRequests.trim() && `Note: ${enquiry.specialRequests.trim()}`
    ].filter(Boolean).join('\n')
    window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(messageText)}`, '_blank', 'noopener,noreferrer')
  }

  return (
    <section id="booking" className="booking-section">
      <div className="booking-intro">
        <p className="eyebrow">YOUR NEXT CHAPTER STARTS HERE</p>
        <h2>Let’s plan something <em>lovely.</em></h2>
        <p>Send a request with your preferred dates. Our team will follow up to confirm availability and pricing.</p>
        <div className="booking-contact-line"><span>Prefer a conversation?</span><button type="button" className="text-link" onClick={enquireOnWhatsApp}>Continue on WhatsApp ↗</button></div>
      </div>

      <div className="booking-panel">
        {submitted ? (
          <div className="booking-confirmation" role="status" aria-live="polite">
            <span className="confirmation-mark" aria-hidden="true">✓</span>
            <p className="eyebrow">REQUEST RECEIVED</p>
            <h3>Thank you, {customer.name.split(' ')[0]}.</h3>
            <p>{message}</p>
            <button type="button" className="text-link" onClick={() => { setSubmitted(false); setStep(1); setMessage('') }}>Make another enquiry <span aria-hidden="true">↗</span></button>
          </div>
        ) : (
          <>
            <div className="booking-panel-heading">
              <div><p className="eyebrow">A PERSONAL ENQUIRY</p><h3>{step === 1 ? 'The details' : 'A little about you'}</h3></div>
              <span className="booking-step">0{step} / 02</span>
            </div>
            <div className="booking-progress" aria-hidden="true"><span className={step === 2 ? 'complete' : ''} /></div>

            {step === 1 ? (
              <form className="booking-form" onSubmit={continueToDetails} noValidate>
                <div className="booking-field">
                  <label htmlFor="booking-type">I’m enquiring about</label>
                  <select id="booking-type" name="enquiryType" value={enquiry.enquiryType} onChange={updateEnquiryType}>
                    <option>Stay enquiry</option>
                    <option>Day visit enquiry</option>
                    <option>Event enquiry</option>
                  </select>
                </div>
                <div className="booking-date-row">
                  <div className="booking-field">
                    <label htmlFor="checkIn">Arrival</label>
                    <input id="checkIn" type="date" name="checkIn" value={enquiry.checkIn} min={today} onChange={(event) => {
                      updateEnquiry(event)
                      if (event.target.value >= enquiry.checkOut) setEnquiry((current) => ({ ...current, checkOut: '' }))
                    }} aria-invalid={Boolean(errors.checkIn)} />
                    {errors.checkIn && <span className="field-error">{errors.checkIn}</span>}
                  </div>
                  <div className="booking-field">
                    <label htmlFor="checkOut">Departure</label>
                    <input id="checkOut" type="date" name="checkOut" value={enquiry.checkOut} min={enquiry.checkIn ? new Date(new Date(enquiry.checkIn).getTime() + 86400000).toLocaleDateString('en-CA') : today} onChange={updateEnquiry} aria-invalid={Boolean(errors.checkOut)} />
                    {errors.checkOut && <span className="field-error">{errors.checkOut}</span>}
                  </div>
                </div>
                <div className="booking-date-row guest-selectors">
                  <div className="booking-field">
                    <label htmlFor="adults">Adults</label>
                    <select id="adults" name="adults" value={enquiry.adults} onChange={updateEnquiry}>{[1, 2, 3, 4, 5, 6].map((number) => <option key={number} value={number}>{number} {number === 1 ? 'adult' : 'adults'}</option>)}</select>
                    {errors.adults && <span className="field-error">{errors.adults}</span>}
                  </div>
                  <div className="booking-field">
                    <label htmlFor="children">Children</label>
                    <select id="children" name="children" value={enquiry.children} onChange={updateEnquiry}>{[0, 1, 2, 3, 4].map((number) => <option key={number} value={number}>{number} {number === 1 ? 'child' : 'children'}</option>)}</select>
                  </div>
                </div>
                <div className="booking-field">
                  <label htmlFor="room">Preferred accommodation / visit</label>
                  <select id="room" name="room" value={enquiry.room} onChange={updateEnquiry}>{roomOptions.map((option) => <option key={option}>{option}</option>)}</select>
                </div>
                <button className="button button-dark booking-submit" type="submit">Continue with a general enquiry <span aria-hidden="true">↗</span></button>
                <div className="booking-intent-actions">
                  <button className="button button-light booking-submit" type="button" disabled={enquiry.enquiryType !== 'Stay enquiry'} onClick={beginBookingRequest}>Continue to booking request <span aria-hidden="true">↗</span></button>
                  <p>{enquiry.enquiryType === 'Stay enquiry' ? 'Sign in or create an account to submit an actual booking request. Availability and pricing are confirmed by the resort.' : 'Day visits and events can be sent as a public enquiry.'}</p>
                </div>
                {message && <p className={`booking-message ${messageType}`} role="alert">{message}</p>}
              </form>
            ) : (
              <form className="booking-form" onSubmit={submitEnquiry} noValidate>
                <div className="request-summary">
                  <p className="eyebrow">YOUR REQUEST</p>
                  <div><span>{enquiry.enquiryType}</span><strong>{enquiry.room}</strong></div>
                  <div><span>Dates</span><strong>{enquiry.checkIn} → {enquiry.checkOut}</strong></div>
                  <div><span>Guests</span><strong>{enquiry.adults} adults · {enquiry.children} {Number(enquiry.children) === 1 ? 'child' : 'children'}</strong></div>
                  <button type="button" className="text-link" onClick={() => setStep(1)}>Edit details</button>
                </div>
                <div className="booking-field">
                  <label htmlFor="customer-name">Full name</label>
                  <input id="customer-name" type="text" name="name" autoComplete="name" value={customer.name} onChange={updateCustomer} aria-invalid={Boolean(errors.name)} />
                  {errors.name && <span className="field-error">{errors.name}</span>}
                </div>
                <div className="booking-field">
                  <label htmlFor="customer-email">Email address</label>
                  <input id="customer-email" type="email" name="email" autoComplete="email" value={customer.email} onChange={updateCustomer} aria-invalid={Boolean(errors.email)} />
                  {errors.email && <span className="field-error">{errors.email}</span>}
                </div>
                <div className="booking-field">
                  <label htmlFor="customer-phone">Mobile number</label>
                  <input id="customer-phone" type="tel" name="phone" autoComplete="tel" placeholder="+91" value={customer.phone} onChange={updateCustomer} aria-invalid={Boolean(errors.phone)} />
                  {errors.phone && <span className="field-error">{errors.phone}</span>}
                </div>
                <div className="booking-field">
                  <label htmlFor="special-requests">Anything else we should know? <span>(optional)</span></label>
                  <textarea id="special-requests" name="specialRequests" rows="3" value={enquiry.specialRequests} onChange={updateEnquiry} />
                </div>
                <p className="booking-disclaimer">This is a request only, not a reservation. The resort will confirm availability and pricing with you.</p>
                <button className="button button-dark booking-submit" type="submit" disabled={isSubmitting}>{isSubmitting ? 'Sending request…' : 'Send my enquiry'} <span aria-hidden="true">↗</span></button>
                {message && <p className={`booking-message ${messageType}`} role="status">{message}</p>}
              </form>
            )}
          </>
        )}
      </div>
    </section>
  )
}

export default Booking
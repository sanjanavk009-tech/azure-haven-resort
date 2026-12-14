import { useEffect, useRef, useState } from 'react'
import { API_BASE_URL } from '../lib/api'
import { createRequestId } from '../auth/customerSession'
import { useLanguage } from '../i18n'
import { ROOM_CAPACITIES } from '../roomCapacities'

const roomOptions = [
  { value: 'To be discussed', labelKey: 'booking.toBeDiscussed' },
  { value: 'Cave Room (2 Beds)', labelKey: 'rooms.caveTwo.name' },
  { value: 'Cave Room (Single)', labelKey: 'rooms.caveSingle.name' },
  { value: 'Deluxe Room', labelKey: 'rooms.deluxe.name' },
  { value: 'Normal Room (3 Guests)', labelKey: 'rooms.normalThree.name' },
  { value: 'Normal Room (4 Guests)', labelKey: 'rooms.normalFour.name' },
  { value: 'Private Pool Room', labelKey: 'rooms.privatePool.name' },
  { value: 'Thoti Mane Room', labelKey: 'rooms.thotiMane.name' },
  { value: 'Tent House', labelKey: 'rooms.tentHouse.name' },
  { value: 'Day visit enquiry', labelKey: 'booking.dayEnquiry' },
  { value: 'Event enquiry', labelKey: 'booking.eventEnquiry' }
]

const initialEnquiry = {
  checkIn: '',
  checkOut: '',
  adults: '2',
  children: '0',
  room: roomOptions[1].value,
  enquiryType: 'Stay enquiry',
  specialRequests: ''
}

const WHATSAPP_NUMBER = import.meta.env.VITE_WHATSAPP_NUMBER || '919844679511'

function Booking() {
  const { t } = useLanguage()
  const [enquiry, setEnquiry] = useState(initialEnquiry)
  const [customer, setCustomer] = useState({ name: '', email: '', phone: '' })
  const [step, setStep] = useState(1)
  const [message, setMessage] = useState('')
  const [messageType, setMessageType] = useState('')
  const [errors, setErrors] = useState({})
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isCheckingAvailability, setIsCheckingAvailability] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [isBookingRequest, setIsBookingRequest] = useState(false)
  const [whatsappOptIn, setWhatsappOptIn] = useState(false)
  const [requestReference, setRequestReference] = useState('')
  const [confirmedBooking, setConfirmedBooking] = useState(null)
  const [availabilityResult, setAvailabilityResult] = useState(null)
  const publicSubmission = useRef(null)

  const today = new Date().toLocaleDateString('en-CA')
  const totalGuests = Number(enquiry.adults) + Number(enquiry.children)
  const confirmedRoomLabel = roomOptions.find((option) => option.value === confirmedBooking?.room)
  const enquiryTypeKey = {
    'Stay enquiry': 'booking.stayEnquiry',
    'Day visit enquiry': 'booking.dayEnquiry',
    'Event enquiry': 'booking.eventEnquiry'
  }[enquiry.enquiryType]
  const roomLabel = roomOptions.find((option) => option.value === enquiry.room)

  useEffect(() => {
    function receiveSearch(event) {
      const { availability, ...search } = event.detail
      setEnquiry((current) => ({ ...current, ...search, enquiryType: 'Stay enquiry' }))
      setAvailabilityResult(availability)
      setErrors({})
      setStep(1)
    }
    function receivePackage(event) {
      const room = event.detail === 'Day visit enquiry' ? 'Day visit enquiry' : event.detail === 'Event enquiry' ? 'Event enquiry' : 'To be discussed'
      setEnquiry((current) => ({ ...current, room, enquiryType: event.detail }))
      setAvailabilityResult(null)
      setErrors({})
      setStep(1)
    }
    function receiveRoom(event) {
      setEnquiry((current) => ({ ...current, room: event.detail, enquiryType: 'Stay enquiry' }))
      setAvailabilityResult(null)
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
    setErrors((current) => ({
      ...current,
      [name]: '',
      ...(['adults', 'children', 'room'].includes(name) ? { adults: '' } : {})
    }))
    setMessage('')
    setAvailabilityResult(null)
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
            ? roomOptions[0].value
            : current.room
    }))
    setErrors({})
    setMessage('')
    setAvailabilityResult(null)
  }

  function validateDates() {
    const nextErrors = {}
    if (!enquiry.checkIn) nextErrors.checkIn = t('booking.dateRequired')
    if (!enquiry.checkOut) nextErrors.checkOut = t('booking.departureRequired')
    if (enquiry.checkIn && enquiry.checkOut && enquiry.checkOut <= enquiry.checkIn) {
      nextErrors.checkOut = t('booking.departureAfterArrival')
    }
    if (totalGuests < 1) nextErrors.adults = t('booking.adultRequired')
    setErrors(nextErrors)
    return Object.keys(nextErrors).length === 0
  }

  function continueToDetails(event) {
    event.preventDefault()
    setMessage('')
    if (validateDates()) {
      setIsBookingRequest(false)
      setStep(2)
    }
  }

  async function beginBookingRequest() {
    setMessage('')
    if (!validateDates()) return
    if (enquiry.enquiryType !== 'Stay enquiry') {
      setMessage(t('booking.dayVisitOnly'))
      setMessageType('error')
      return
    }
    if (!roomOptions.some((option) => option.value === enquiry.room && option.value !== 'To be discussed')) {
      setMessage(t('booking.selectRoom'))
      setMessageType('error')
      return
    }
    const roomCapacity = ROOM_CAPACITIES[enquiry.room]
    if (Number.isInteger(roomCapacity) && totalGuests > roomCapacity) {
      const capacityMessage = t('booking.roomCapacityExceeded', { count: roomCapacity })
      setErrors({ adults: capacityMessage })
      setMessage(capacityMessage)
      setMessageType('error')
      return
    }

    setIsCheckingAvailability(true)
    let result = availabilityResult
    try {
      if (!result) {
        const response = await fetch(`${API_BASE_URL}/api/check-availability`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            checkIn: enquiry.checkIn,
            checkOut: enquiry.checkOut,
            room: enquiry.room
          })
        })
        const data = await response.json()
        if (data.code === 'ROOM_INVENTORY_UNCONFIGURED') {
          result = { available: false, inventoryConfigured: false }
        } else if (!response.ok || !data.success) {
          throw new Error(data.message || t('booking.availabilityError'))
        } else {
          result = {
            available: data.available,
            availableRooms: data.availableRooms,
            inventoryConfigured: data.inventoryConfigured
          }
        }
      }

      setAvailabilityResult(result)
      if (result.failed) {
        setMessage(t('booking.availabilityError'))
        setMessageType('error')
      } else if (!result.inventoryConfigured) {
        setMessage(t('booking.inventoryUnknown'))
        setMessageType('error')
      } else if (!result.available) {
        setMessage(t('booking.noAvailability'))
        setMessageType('error')
      } else {
        setIsBookingRequest(true)
        setStep(2)
      }
    } catch {
      setAvailabilityResult({ available: false, inventoryConfigured: true, failed: true })
      setMessage(t('booking.availabilityError'))
      setMessageType('error')
    } finally {
      setIsCheckingAvailability(false)
    }
  }

  function validateCustomer() {
    const nextErrors = {}
    if (!customer.name.trim() || customer.name.trim().length < 2) nextErrors.name = t('booking.nameRequired')
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customer.email.trim())) nextErrors.email = t('booking.emailInvalid')
    const normalizedPhone = customer.phone.trim().replace(/[\s().-]/g, '')
    if (!/^\+[1-9]\d{7,14}$/.test(normalizedPhone)) nextErrors.phone = t('booking.phoneInvalid')
    setErrors(nextErrors)
    return Object.keys(nextErrors).length === 0
  }

  async function submitEnquiry(event) {
    event.preventDefault()
    if (isSubmitting || !validateCustomer()) return

    setIsSubmitting(true)
    setMessage(t('booking.sending'))
    setMessageType('pending')
    const requestNote = [
      `Enquiry type: ${enquiry.enquiryType}`,
      `Adults: ${enquiry.adults}`,
      `Children: ${enquiry.children}`,
      enquiry.specialRequests.trim()
    ].filter(Boolean).join('\n')

    try {
      const requestBody = isBookingRequest
        ? {
            checkIn: enquiry.checkIn,
            checkOut: enquiry.checkOut,
            adults: Number(enquiry.adults),
            children: Number(enquiry.children),
            guests: totalGuests,
            room: enquiry.room,
            name: customer.name.trim(),
            email: customer.email.trim().toLowerCase(),
            phone: customer.phone.trim(),
            specialRequests: enquiry.specialRequests.trim(),
            whatsappOptIn,
            website: event.currentTarget.elements.namedItem('website')?.value || ''
          }
        : {
            checkIn: enquiry.checkIn,
            checkOut: enquiry.checkOut,
            guests: totalGuests,
            room: enquiry.room,
            name: customer.name.trim(),
            email: customer.email.trim().toLowerCase(),
            phone: customer.phone.trim(),
            specialRequests: requestNote
          }
      const fingerprint = JSON.stringify(requestBody)
      if (publicSubmission.current?.fingerprint !== fingerprint) {
        publicSubmission.current = { fingerprint, key: createRequestId() }
      }

      const response = await fetch(`${API_BASE_URL}${isBookingRequest ? '/api/bookings' : '/api/enquiries'}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Idempotency-Key': publicSubmission.current.key
        },
        body: JSON.stringify(requestBody)
      })
      const contentType = response.headers.get('content-type') || ''
      if (!contentType.includes('application/json')) {
        throw new Error(t('booking.apiUnavailable'))
      }
      const data = await response.json()
      if (!response.ok || !data.success) {
        const requestError = new Error(data.message || t('booking.apiFailed'))
        requestError.status = response.status
        requestError.code = data.code
        throw requestError
      }
      publicSubmission.current = null
      setRequestReference(data.booking?.requestReference || data.enquiry?.requestReference || '')
      setConfirmedBooking(isBookingRequest ? data.booking : null)
      setSubmitted(true)
      setMessage(isBookingRequest ? t('booking.bookingReceived') : t('booking.receivedCopy'))
      setMessageType('success')
    } catch (error) {
      const errorMessage = error instanceof TypeError
        ? t('booking.apiUnavailable')
        : error.code === 'ROOM_UNAVAILABLE'
          ? t('booking.noAvailability')
          : error.code === 'ROOM_INVENTORY_UNCONFIGURED'
            ? t('booking.inventoryUnknown')
            : error.status === 429
              ? t('booking.rateLimited')
        : error.status === 409
          ? t('booking.apiConflict')
          : error.status === 400
            ? t('booking.apiValidation')
            : t('booking.apiFailed')
      setMessage(errorMessage)
      setMessageType('error')
      if (error.code === 'ROOM_UNAVAILABLE' || error.code === 'ROOM_INVENTORY_UNCONFIGURED') {
        setAvailabilityResult({
          available: false,
          inventoryConfigured: error.code !== 'ROOM_INVENTORY_UNCONFIGURED'
        })
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  function enquireOnWhatsApp() {
    const messageText = [
      t('booking.whatsappMessage'),
      `${t('booking.enquiringAbout')}: ${t(enquiryTypeKey)}`,
      `${t('booking.dates')}: ${enquiry.checkIn || t('booking.toBeDiscussed')} – ${enquiry.checkOut || t('booking.toBeDiscussed')}`,
      `${t('booking.guests')}: ${enquiry.adults} ${t('booking.adults')} · ${enquiry.children} ${t('booking.childrenCount')}`,
      `${t('booking.preferredAccommodation')}: ${t(roomLabel?.labelKey || 'booking.toBeDiscussed')}`,
      enquiry.specialRequests.trim() && `${t('booking.specialRequests')}: ${enquiry.specialRequests.trim()}`
    ].filter(Boolean).join('\n')
    window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(messageText)}`, '_blank', 'noopener,noreferrer')
  }

  return (
    <section id="booking" className="booking-section">
      <div className="booking-intro">
        <p className="eyebrow">{t('booking.eyebrow')}</p>
        <h2>{t('booking.title')}</h2>
        <p>{t('booking.intro')}</p>
        <div className="booking-contact-line"><span>{t('booking.preferConversation')}</span><button type="button" className="text-link" onClick={enquireOnWhatsApp}>{t('booking.whatsapp')} ↗</button></div>
      </div>

      <div className="booking-panel">
        {submitted ? (
          <div className="booking-confirmation" role="status" aria-live="polite">
            <span className="confirmation-mark" aria-hidden="true">✓</span>
            <p className="eyebrow">{isBookingRequest ? t('booking.bookingConfirmedLabel') : t('booking.requestReceived')}</p>
            <h3>{t('booking.thankYou', { name: customer.name.split(' ')[0] })}</h3>
            <p>{message}</p>
            {confirmedBooking && <div className="booking-confirmed-details">
              <div><span>{t('booking.confirmedStatus')}</span><strong>{t('booking.confirmed')}</strong></div>
              <div><span>{t('booking.preferredAccommodation')}</span><strong>{t(confirmedRoomLabel?.labelKey || 'booking.toBeDiscussed')}</strong></div>
              <div><span>{t('booking.dates')}</span><strong>{confirmedBooking.checkIn?.slice(0, 10)} – {confirmedBooking.checkOut?.slice(0, 10)}</strong></div>
              <div><span>{t('booking.guests')}</span><strong>{confirmedBooking.adults} {t('booking.adults')} · {confirmedBooking.children} {t('booking.childrenCount')}</strong></div>
            </div>}
            <button type="button" className="text-link" onClick={() => { setSubmitted(false); setStep(1); setMessage(''); setRequestReference(''); setConfirmedBooking(null); setWhatsappOptIn(false) }}>{t('booking.anotherEnquiry')} <span aria-hidden="true">↗</span></button>
            {requestReference && <p className="booking-reference"><span>{t(isBookingRequest ? 'booking.bookingReference' : 'booking.requestReference')}</span><strong>{requestReference}</strong></p>}
          </div>
        ) : (
          <>
            <div className="booking-panel-heading">
              <div><p className="eyebrow">{t('booking.formEyebrow')}</p><h3>{step === 1 ? t('booking.stepDetails') : t('booking.stepAboutYou')}</h3></div>
              <span className="booking-step">0{step} / 02</span>
            </div>
            <div className="booking-progress" aria-hidden="true"><span className={step === 2 ? 'complete' : ''} /></div>
            {availabilityResult && (
              <p className={`booking-availability-result ${availabilityResult.available ? 'available' : 'unavailable'}`} role="status" aria-live="polite">
                {availabilityResult.failed
                  ? t('booking.availabilityError')
                  : !availabilityResult.inventoryConfigured
                    ? t('booking.inventoryUnknown')
                    : availabilityResult.available
                      ? t('booking.availableRooms', { count: availabilityResult.availableRooms })
                      : t('booking.noAvailability')}
              </p>
            )}

            {step === 1 ? (
              <form className="booking-form" onSubmit={continueToDetails} noValidate>
                <div className="booking-field">
                  <label htmlFor="booking-type">{t('booking.enquiringAbout')}</label>
                  <select id="booking-type" name="enquiryType" value={enquiry.enquiryType} onChange={updateEnquiryType}>
                    <option value="Stay enquiry">{t('booking.stayEnquiry')}</option>
                    <option value="Day visit enquiry">{t('booking.dayEnquiry')}</option>
                    <option value="Event enquiry">{t('booking.eventEnquiry')}</option>
                  </select>
                </div>
                <div className="booking-date-row">
                  <div className="booking-field">
                    <label htmlFor="checkIn">{t('booking.arrival')}</label>
                    <input id="checkIn" type="date" name="checkIn" value={enquiry.checkIn} min={today} onChange={(event) => {
                      updateEnquiry(event)
                      if (event.target.value >= enquiry.checkOut) setEnquiry((current) => ({ ...current, checkOut: '' }))
                    }} aria-invalid={Boolean(errors.checkIn)} />
                    {errors.checkIn && <span className="field-error">{errors.checkIn}</span>}
                  </div>
                  <div className="booking-field">
                    <label htmlFor="checkOut">{t('booking.departure')}</label>
                    <input id="checkOut" type="date" name="checkOut" value={enquiry.checkOut} min={enquiry.checkIn ? new Date(new Date(enquiry.checkIn).getTime() + 86400000).toLocaleDateString('en-CA') : today} onChange={updateEnquiry} aria-invalid={Boolean(errors.checkOut)} />
                    {errors.checkOut && <span className="field-error">{errors.checkOut}</span>}
                  </div>
                </div>
                <div className="booking-date-row guest-selectors">
                  <div className="booking-field">
                    <label htmlFor="adults">{t('booking.adults')}</label>
                    <select id="adults" name="adults" value={enquiry.adults} onChange={updateEnquiry}>{[1, 2, 3, 4, 5, 6].map((number) => <option key={number} value={number}>{number} {t(number === 1 ? 'booking.adult' : 'booking.adultsCount')}</option>)}</select>
                    {errors.adults && <span className="field-error">{errors.adults}</span>}
                  </div>
                  <div className="booking-field">
                    <label htmlFor="children">{t('booking.children')}</label>
                    <select id="children" name="children" value={enquiry.children} onChange={updateEnquiry}>{[0, 1, 2, 3, 4].map((number) => <option key={number} value={number}>{number} {t(number === 1 ? 'booking.child' : 'booking.childrenCount')}</option>)}</select>
                  </div>
                </div>
                <div className="booking-field">
                  <label htmlFor="room">{t('booking.preferredAccommodation')}</label>
                  <select id="room" name="room" value={enquiry.room} onChange={updateEnquiry}>{roomOptions.map((option) => <option key={option.value} value={option.value}>{t(option.labelKey)}</option>)}</select>
                </div>
                <button className="button button-dark booking-submit" type="submit">{t('booking.generalEnquiry')} <span aria-hidden="true">↗</span></button>
                <div className="booking-intent-actions">
                <button className="button button-light booking-submit" type="button" disabled={enquiry.enquiryType !== 'Stay enquiry' || isCheckingAvailability} onClick={beginBookingRequest}>{isCheckingAvailability ? t('hero.checking') : t('booking.bookingRequest')} <span aria-hidden="true">↗</span></button>
                <p>{enquiry.enquiryType === 'Stay enquiry' ? t('booking.signInHint') : t('booking.publicEnquiryHint')}</p>
                </div>
                {message && <p className={`booking-message ${messageType}`} role="alert">{message}</p>}
              </form>
            ) : (
              <form className="booking-form" onSubmit={submitEnquiry} noValidate>
                {isBookingRequest && <input type="text" name="website" tabIndex="-1" autoComplete="off" hidden />}
                <div className="request-summary">
                  <p className="eyebrow">{t('booking.request')}</p>
                  <div><span>{t(enquiryTypeKey)}</span><strong>{t(roomLabel?.labelKey || 'booking.toBeDiscussed')}</strong></div>
                  <div><span>{t('booking.dates')}</span><strong>{enquiry.checkIn} → {enquiry.checkOut}</strong></div>
                  <div><span>{t('booking.guests')}</span><strong>{enquiry.adults} {t('booking.adults')} · {enquiry.children} {t(Number(enquiry.children) === 1 ? 'booking.child' : 'booking.childrenCount')}</strong></div>
                  <button type="button" className="text-link" onClick={() => setStep(1)}>{t('booking.editDetails')}</button>
                </div>
                <div className="booking-field">
                  <label htmlFor="customer-name">{t('booking.fullName')}</label>
                  <input id="customer-name" type="text" name="name" autoComplete="name" maxLength="80" value={customer.name} onChange={updateCustomer} aria-invalid={Boolean(errors.name)} />
                  {errors.name && <span className="field-error">{errors.name}</span>}
                </div>
                <div className="booking-field">
                  <label htmlFor="customer-email">{t('booking.email')}</label>
                  <input id="customer-email" type="email" name="email" autoComplete="email" value={customer.email} onChange={updateCustomer} aria-invalid={Boolean(errors.email)} />
                  {errors.email && <span className="field-error">{errors.email}</span>}
                </div>
                <div className="booking-field">
                  <label htmlFor="customer-phone">{t('booking.mobile')}</label>
                  <input id="customer-phone" type="tel" name="phone" autoComplete="tel" placeholder="+91 98765 43210" value={customer.phone} onChange={updateCustomer} aria-invalid={Boolean(errors.phone)} />
                  {errors.phone && <span className="field-error">{errors.phone}</span>}
                </div>
                {isBookingRequest && <label className="customer-whatsapp-optin"><input type="checkbox" checked={whatsappOptIn} onChange={(event) => setWhatsappOptIn(event.target.checked)} /><span>{t('booking.sendWhatsApp')}<small>{t('confirmation.whatsappConsentNote')}</small></span></label>}
                <div className="booking-field">
                  <label htmlFor="special-requests">{t('booking.optionalNote')} <span>{t('booking.optional')}</span></label>
                  <textarea id="special-requests" name="specialRequests" rows="3" maxLength="2000" value={enquiry.specialRequests} onChange={updateEnquiry} />
                </div>
                <p className="booking-disclaimer">{t('booking.disclaimer')}</p>
                <button className="button button-dark booking-submit" type="submit" disabled={isSubmitting}>{isSubmitting ? t('booking.sending') : isBookingRequest ? t('booking.sendBooking') : t('booking.sendEnquiry')} <span aria-hidden="true">↗</span></button>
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
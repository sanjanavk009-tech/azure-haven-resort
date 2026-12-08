import { useEffect, useState } from 'react'
import { ArrowLeft, LoaderCircle, ShieldCheck } from 'lucide-react'
import { adminJson, formatAdminDate } from '../admin/adminApi'
import {
  clearCustomerSession,
  CUSTOMER_TOKEN_KEY,
  getCustomerProfile,
  PENDING_BOOKING_KEY
} from './customerSession'

function readBookingDraft() {
  try {
    return JSON.parse(sessionStorage.getItem(PENDING_BOOKING_KEY) || 'null')
  } catch {
    return null
  }
}

function BookingConfirmation() {
  const [token] = useState(() => sessionStorage.getItem(CUSTOMER_TOKEN_KEY))
  const [profile] = useState(getCustomerProfile)
  const [draft] = useState(readBookingDraft)
  const [specialRequests, setSpecialRequests] = useState(draft?.specialRequests || '')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [booking, setBooking] = useState(null)

  useEffect(() => {
    if (!token) {
      window.location.replace(`/login?returnTo=${encodeURIComponent('/booking/confirm')}`)
    } else if (!draft) {
      window.location.replace('/#booking')
    }
  }, [token, draft])

  async function submitBooking(event) {
    event.preventDefault()
    if (!token || !draft || isSubmitting) return

    setIsSubmitting(true)
    setError('')
    try {
      const result = await adminJson('/api/bookings', token, {
        method: 'POST',
        body: JSON.stringify({
          checkIn: draft.checkIn,
          checkOut: draft.checkOut,
          adults: draft.adults,
          children: draft.children,
          guests: draft.guests,
          room: draft.room,
          specialRequests: specialRequests.trim()
        })
      })
      setBooking(result.booking)
      sessionStorage.removeItem(PENDING_BOOKING_KEY)
    } catch (requestError) {
      if (requestError.status === 401) {
        clearCustomerSession()
        window.location.assign(`/login?returnTo=${encodeURIComponent('/booking/confirm')}`)
        return
      }
      setError(requestError.status === 403
        ? 'A verified customer account is required to submit a booking request.'
        : requestError.message || 'Unable to send your booking request.')
    } finally {
      setIsSubmitting(false)
    }
  }

  if (!token || !draft) {
    return <main className="admin-loading"><LoaderCircle className="admin-spinner" size={23} /><span>Returning to your booking</span></main>
  }

  return (
    <main className="customer-booking-page">
      <header className="customer-booking-header"><a className="admin-brand-link" href="/"><span className="admin-brand-seal">RR</span><span>ROYAL ROCK<small>RETREAT · MAGADI</small></span></a><a href="/account">My account <span aria-hidden="true">↗</span></a></header>
      <div className="customer-booking-content">
        <a className="customer-back-link" href="/#booking"><ArrowLeft size={14} /> Back to the resort</a>
        {booking ? (
          <section className="customer-booking-success" role="status" aria-live="polite">
            <div className="admin-verification-icon complete"><ShieldCheck size={23} /></div>
            <p className="admin-overline">REQUEST RECEIVED · {booking.status || 'pending'}</p>
            <h1>Your request is with our team.</h1>
            <p>Your dates and accommodation are not confirmed yet. The resort will contact you to confirm availability and pricing.</p>
            <div className="customer-booking-summary"><span>{booking.room}</span><strong>{formatAdminDate(booking.checkIn)} – {formatAdminDate(booking.checkOut)}</strong><small>{booking.guests} guests · Request #{String(booking._id).slice(-6)}</small></div>
            <a className="admin-primary-button" href="/account">View my account</a>
          </section>
        ) : (
          <div className="customer-booking-layout">
            <section className="customer-booking-intro"><p className="admin-overline">BOOKING REQUEST</p><h1>Review your <em>stay.</em></h1><p>This sends a request to the resort team. It does not reserve a room or confirm availability.</p><div className="customer-account-summary"><span className="admin-avatar">{profile?.name?.slice(0, 1)?.toUpperCase() || 'G'}</span><div><strong>{profile?.name || 'Signed-in customer'}</strong><small>{profile?.email || 'Customer account'}</small></div></div></section>
            <form className="customer-booking-form" onSubmit={submitBooking}>
              <p className="admin-overline">YOUR SELECTION</p>
              <div className="customer-booking-row"><span>Accommodation</span><strong>{draft.room}</strong></div>
              <div className="customer-booking-row"><span>Check-in</span><strong>{formatAdminDate(draft.checkIn)}</strong></div>
              <div className="customer-booking-row"><span>Check-out</span><strong>{formatAdminDate(draft.checkOut)}</strong></div>
              <div className="customer-booking-row"><span>Guests</span><strong>{draft.adults} adults · {draft.children} {draft.children === 1 ? 'child' : 'children'} ({draft.guests} total)</strong></div>
              <label htmlFor="booking-special-requests">Notes for the resort <span>(optional)</span></label>
              <textarea id="booking-special-requests" rows="3" maxLength="2000" value={specialRequests} onChange={(event) => setSpecialRequests(event.target.value)} />
              {error && <p className="admin-form-error" role="alert">{error}</p>}
              <button type="submit" className="admin-primary-button" disabled={isSubmitting}>{isSubmitting ? <><LoaderCircle size={16} className="admin-spinner" /> Sending request…</> : 'Send booking request'}</button>
            </form>
          </div>
        )}
      </div>
    </main>
  )
}

export default BookingConfirmation
import { useEffect, useState } from 'react'
import { ArrowLeft, LoaderCircle, ShieldCheck } from 'lucide-react'
import { adminJson } from '../admin/adminApi'
import {
  clearCustomerSession,
  createRequestId,
  CUSTOMER_TOKEN_KEY,
  getCustomerProfile,
  PENDING_BOOKING_KEY
} from './customerSession'
import { useLanguage } from '../i18n'

const accommodationKeys = {
  'Cave Room (2 Beds)': 'rooms.caveTwo.name',
  'Cave Room (Single)': 'rooms.caveSingle.name',
  'Deluxe Room': 'rooms.deluxe.name',
  'Normal Room (3 Guests)': 'rooms.normalThree.name',
  'Normal Room (4 Guests)': 'rooms.normalFour.name',
  'Private Pool Room': 'rooms.privatePool.name',
  'Thoti Mane Room': 'rooms.thotiMane.name',
  'Tent House': 'rooms.tentHouse.name'
}

function formatBookingDate(value, language) {
  if (!value) return '—'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return '—'
  const locale = { en: 'en-IN', kn: 'kn-IN', hi: 'hi-IN' }[language]
  return new Intl.DateTimeFormat(locale, { dateStyle: 'medium' }).format(date)
}

function readBookingDraft() {
  try {
    const draft = JSON.parse(sessionStorage.getItem(PENDING_BOOKING_KEY) || 'null')
    if (!draft) return null
    if (!draft.idempotencyKey) {
      draft.idempotencyKey = createRequestId()
      sessionStorage.setItem(PENDING_BOOKING_KEY, JSON.stringify(draft))
    }
    return draft
  } catch {
    return null
  }
}

function BookingConfirmation() {
  const { language, t } = useLanguage()
  const [token] = useState(() => sessionStorage.getItem(CUSTOMER_TOKEN_KEY))
  const [profile] = useState(getCustomerProfile)
  const [draft] = useState(readBookingDraft)
  const [specialRequests, setSpecialRequests] = useState(draft?.specialRequests || '')
  const [whatsappOptIn, setWhatsappOptIn] = useState(false)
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
        headers: { 'Idempotency-Key': draft.idempotencyKey },
        body: JSON.stringify({
          checkIn: draft.checkIn,
          checkOut: draft.checkOut,
          adults: draft.adults,
          children: draft.children,
          guests: draft.guests,
          room: draft.room,
          specialRequests: specialRequests.trim(),
          whatsappOptIn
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
        ? t('confirmation.verifiedRequired')
        : requestError.status === 409
          ? t('booking.apiConflict')
          : requestError.status === 400
            ? t('booking.apiValidation')
            : requestError.status
              ? t('confirmation.bookingError')
              : t('auth.networkError'))
    } finally {
      setIsSubmitting(false)
    }
  }

  if (!token || !draft) {
    return <main className="admin-loading"><LoaderCircle className="admin-spinner" size={23} /><span>{t('confirmation.returning')}</span></main>
  }

  return (
    <main className="customer-booking-page">
      <header className="customer-booking-header"><a className="admin-brand-link" href="/"><span className="admin-brand-seal">RR</span><span>ROYAL ROCK<small>RETREAT · MAGADI</small></span></a><a href="/account">{t('confirmation.myAccount')} <span aria-hidden="true">↗</span></a></header>
      <div className="customer-booking-content">
        <a className="customer-back-link" href="/#booking"><ArrowLeft size={14} /> {t('confirmation.back')}</a>
        {booking ? (
          <section className="customer-booking-success" role="status" aria-live="polite">
            <div className="admin-verification-icon complete"><ShieldCheck size={23} /></div>
            <p className="admin-overline">{t('confirmation.received', { status: t(`confirmation.status.${booking.status || 'pending'}`) })}</p>
            <h1>{t('confirmation.title')}</h1>
            <p>{t('confirmation.body')}</p>
            <div className="customer-booking-summary"><span>{t(accommodationKeys[booking.room] || 'booking.toBeDiscussed')}</span><strong>{formatBookingDate(booking.checkIn, language)} – {formatBookingDate(booking.checkOut, language)}</strong><small>{booking.guests} {t('booking.guests')} · {booking.requestReference || t('confirmation.requestNumber', { id: String(booking._id).slice(-6) })}</small></div>
            {booking.customerWhatsAppStatus === 'not_requested' && (
              <p className="customer-whatsapp-not-requested" role="status">{t('confirmation.whatsappNotRequested')}</p>
            )}
            <a className="admin-primary-button" href="/account">{t('confirmation.viewAccount')}</a>
          </section>
        ) : (
          <div className="customer-booking-layout">
            <section className="customer-booking-intro"><p className="admin-overline">{t('confirmation.overline')}</p><h1>{t('confirmation.review')}</h1><p>{t('confirmation.intro')}</p><div className="customer-account-summary"><span className="admin-avatar">{profile?.name?.slice(0, 1)?.toUpperCase() || 'G'}</span><div><strong>{profile?.name || t('confirmation.signedIn')}</strong><small>{profile?.email || t('account.overline')}</small></div></div></section>
            <form className="customer-booking-form" onSubmit={submitBooking}>
              <p className="admin-overline">{t('confirmation.selection')}</p>
              <div className="customer-booking-row"><span>{t('confirmation.accommodation')}</span><strong>{t(accommodationKeys[draft.room] || 'booking.toBeDiscussed')}</strong></div>
              <div className="customer-booking-row"><span>{t('confirmation.checkIn')}</span><strong>{formatBookingDate(draft.checkIn, language)}</strong></div>
              <div className="customer-booking-row"><span>{t('confirmation.checkOut')}</span><strong>{formatBookingDate(draft.checkOut, language)}</strong></div>
              <div className="customer-booking-row"><span>{t('booking.guests')}</span><strong>{draft.adults} {t('booking.adults')} · {draft.children} {t(draft.children === 1 ? 'booking.child' : 'booking.childrenCount')} ({draft.guests} {t('booking.guests').toLowerCase()})</strong></div>
              <label htmlFor="booking-special-requests">{t('confirmation.notes')} <span>{t('booking.optional')}</span></label>
              <textarea id="booking-special-requests" rows="3" maxLength="2000" value={specialRequests} onChange={(event) => setSpecialRequests(event.target.value)} />
              <label className="customer-whatsapp-optin">
                <input type="checkbox" checked={whatsappOptIn} onChange={(event) => setWhatsappOptIn(event.target.checked)} aria-describedby="whatsapp-consent-note" />
                <span>{t('confirmation.whatsappOptIn')}<small id="whatsapp-consent-note">{t('confirmation.whatsappConsentNote')}</small></span>
              </label>
              {error && <p className="admin-form-error" role="alert">{error}</p>}
              <button type="submit" className="admin-primary-button" disabled={isSubmitting}>{isSubmitting ? <><LoaderCircle size={16} className="admin-spinner" /> {t('confirmation.sending')}</> : t('confirmation.send')}</button>
            </form>
          </div>
        )}
      </div>
    </main>
  )
}

export default BookingConfirmation
import { useState } from 'react'
import { ArrowLeft, ArrowRight, Check, LoaderCircle, MailCheck, PhoneCall, ShieldCheck } from 'lucide-react'
import { adminJson } from './adminApi'
import './Admin.css'

const initialDetails = { name: '', email: '', country: '', phone: '', password: '', confirmPassword: '' }

function AdminRegister() {
  const [details, setDetails] = useState(initialDetails)
  const [email, setEmail] = useState('')
  const [otp, setOtp] = useState('')
  const [step, setStep] = useState('register')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  function updateDetail(event) {
    setDetails((current) => ({ ...current, [event.target.name]: event.target.value }))
    setError('')
    setMessage('')
  }

  async function submitRegistration(event) {
    event.preventDefault()
    setError('')
    setMessage('')
    if (details.password !== details.confirmPassword) {
      setError('The passwords do not match.')
      return
    }
    if (details.password.length < 8 || details.password.length > 128) {
      setError('Password must be between 8 and 128 characters.')
      return
    }

    setIsSubmitting(true)
    try {
      const result = await adminJson('/api/auth/register', null, {
        method: 'POST',
        body: JSON.stringify({
          name: details.name.trim(),
          email: details.email.trim().toLowerCase(),
          country: details.country.trim(),
          phone: details.phone.trim(),
          password: details.password
        })
      })
      const registeredEmail = result.email || details.email.trim().toLowerCase()
      setEmail(registeredEmail)
      setDetails((current) => ({ ...current, password: '', confirmPassword: '' }))
      setMessage(result.message || 'Account created. Check your email for the verification code.')
      setStep('email')
    } catch (requestError) {
      setError(requestError.message || 'Unable to create the account.')
    } finally {
      setIsSubmitting(false)
    }
  }

  async function verifyEmail(event) {
    event.preventDefault()
    setIsSubmitting(true)
    setError('')
    setMessage('')
    try {
      const result = await adminJson('/api/auth/verify-email', null, {
        method: 'POST',
        body: JSON.stringify({ email, otp: otp.trim() })
      })
      setMessage(result.message || 'Email verified successfully.')
      setOtp('')
      setStep('phone-start')
    } catch (requestError) {
      setError(requestError.message || 'Unable to verify the email code.')
    } finally {
      setIsSubmitting(false)
    }
  }

  async function resendEmailCode() {
    setIsSubmitting(true)
    setError('')
    setMessage('')
    try {
      const result = await adminJson('/api/auth/resend-registration-otp', null, {
        method: 'POST',
        body: JSON.stringify({ email })
      })
      setMessage(result.message || 'If the account needs verification, a new email code will be sent.')
    } catch (requestError) {
      setError(requestError.message || 'Unable to resend the email code.')
    } finally {
      setIsSubmitting(false)
    }
  }

  async function sendPhoneCode() {
    setIsSubmitting(true)
    setError('')
    setMessage('')
    try {
      const result = await adminJson('/api/auth/send-phone-otp', null, {
        method: 'POST',
        body: JSON.stringify({ email })
      })
      setMessage(result.message || 'Phone verification code requested.')
      setStep('phone')
    } catch (requestError) {
      setError(requestError.message || 'Unable to send the phone verification code.')
    } finally {
      setIsSubmitting(false)
    }
  }

  async function verifyPhone(event) {
    event.preventDefault()
    setIsSubmitting(true)
    setError('')
    setMessage('')
    try {
      const result = await adminJson('/api/auth/verify-phone', null, {
        method: 'POST',
        body: JSON.stringify({ email, otp: otp.trim() })
      })
      setMessage(result.message || 'Phone verified successfully.')
      setOtp('')
      setStep('complete')
    } catch (requestError) {
      setError(requestError.message || 'Unable to verify the phone code.')
    } finally {
      setIsSubmitting(false)
    }
  }

  const stepTitle = step === 'register'
    ? 'Create your account'
    : step === 'email'
      ? 'Verify your email'
      : step === 'phone-start'
        ? 'Verify your phone'
        : step === 'phone'
          ? 'Enter your phone code'
          : 'Account verified'

  return (
    <main className="admin-login-page admin-register-page">
      <aside className="admin-login-brand-panel">
        <a className="admin-brand-link" href="/"><span className="admin-brand-seal">RR</span><span>ROYAL ROCK<small>RETREAT · MAGADI</small></span></a>
        <div className="admin-login-message"><p className="admin-overline">RESORT MANAGEMENT</p><h1>Your first step<br />toward <em>the team.</em></h1><p>Create a verified account, then request admin promotion through the secure backend command.</p></div>
        <span className="admin-login-location">MAGADI · KARNATAKA</span>
      </aside>

      <section className="admin-login-main">
        <div className="admin-registration-card">
          <div className="admin-registration-heading">
            <p className="admin-overline">ACCOUNT SETUP · {step === 'register' ? '01 / 03' : step === 'email' ? '02 / 03' : step === 'complete' ? '03 / 03' : '03 / 03'}</p>
            <h2>{stepTitle}</h2>
            {step !== 'register' && step !== 'complete' && <p className="admin-form-intro">Verification for <strong>{email}</strong></p>}
          </div>

          {step === 'register' && <form className="admin-registration-form" onSubmit={submitRegistration}>
            <label htmlFor="register-name">Full name</label>
            <input id="register-name" name="name" autoComplete="name" minLength="2" maxLength="80" required value={details.name} onChange={updateDetail} />
            <label htmlFor="register-email">Email address</label>
            <input id="register-email" name="email" type="email" autoComplete="email" required value={details.email} onChange={updateDetail} />
            <label htmlFor="register-country">Country / region</label>
            <input id="register-country" name="country" autoComplete="country-name" required value={details.country} onChange={updateDetail} />
            <label htmlFor="register-phone">Phone number with country code</label>
            <input id="register-phone" name="phone" type="tel" autoComplete="tel" placeholder="+91 98765 43210" required value={details.phone} onChange={updateDetail} />
            <label htmlFor="register-password">Password <span>8–128 characters</span></label>
            <input id="register-password" name="password" type="password" autoComplete="new-password" minLength="8" maxLength="128" required value={details.password} onChange={updateDetail} />
            <label htmlFor="register-confirm-password">Confirm password</label>
            <input id="register-confirm-password" name="confirmPassword" type="password" autoComplete="new-password" minLength="8" maxLength="128" required value={details.confirmPassword} onChange={updateDetail} />
            <p className="admin-registration-note">Creating an account does not grant administrator access.</p>
            {error && <p className="admin-form-error" role="alert">{error}</p>}
            <button type="submit" className="admin-primary-button" disabled={isSubmitting}>{isSubmitting ? <><LoaderCircle size={16} className="admin-spinner" /> Creating account…</> : <>Create account <ArrowRight size={16} /></>}</button>
          </form>}

          {step === 'email' && <form className="admin-registration-form" onSubmit={verifyEmail}>
            <div className="admin-verification-icon"><MailCheck size={23} /></div>
            <p className="admin-verification-copy">Enter the six-digit code sent to your email address.</p>
            <label htmlFor="email-otp">Email verification code</label>
            <input id="email-otp" className="admin-otp-input" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength="6" required value={otp} onChange={(event) => setOtp(event.target.value.replace(/\D/g, '').slice(0, 6))} />
            {error && <p className="admin-form-error" role="alert">{error}</p>}
            {message && <p className="admin-form-success" role="status">{message}</p>}
            <button type="submit" className="admin-primary-button" disabled={isSubmitting || otp.length !== 6}>{isSubmitting ? 'Verifying…' : <>Verify email <ArrowRight size={16} /></>}</button>
            <button type="button" className="admin-secondary-button" onClick={resendEmailCode} disabled={isSubmitting}>Resend email code</button>
          </form>}

          {step === 'phone-start' && <div className="admin-registration-form">
            <div className="admin-verification-icon"><PhoneCall size={22} /></div>
            <p className="admin-verification-copy">Your email is verified. Request a text message to the phone number on your account.</p>
            {message && <p className="admin-form-success" role="status">{message}</p>}
            {error && <p className="admin-form-error" role="alert">{error}</p>}
            <button type="button" className="admin-primary-button" onClick={sendPhoneCode} disabled={isSubmitting}>{isSubmitting ? 'Sending code…' : <>Send phone code <ArrowRight size={16} /></>}</button>
          </div>}

          {step === 'phone' && <form className="admin-registration-form" onSubmit={verifyPhone}>
            <div className="admin-verification-icon"><PhoneCall size={22} /></div>
            <p className="admin-verification-copy">Enter the six-digit SMS code sent to the phone number on your account.</p>
            <label htmlFor="phone-otp">Phone verification code</label>
            <input id="phone-otp" className="admin-otp-input" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength="6" required value={otp} onChange={(event) => setOtp(event.target.value.replace(/\D/g, '').slice(0, 6))} />
            {error && <p className="admin-form-error" role="alert">{error}</p>}
            {message && <p className="admin-form-success" role="status">{message}</p>}
            <button type="submit" className="admin-primary-button" disabled={isSubmitting || otp.length !== 6}>{isSubmitting ? 'Verifying…' : <>Verify phone <ArrowRight size={16} /></>}</button>
          </form>}

          {step === 'complete' && <div className="admin-registration-form admin-registration-complete">
            <div className="admin-verification-icon complete"><Check size={22} /></div>
            <p className="admin-form-success" role="status">Your email and phone are verified. {message}</p>
            <div className="admin-promotion-note"><ShieldCheck size={18} /><p>To access the dashboard, an operator must promote this account using the secure backend provisioning command. Registration does not grant admin access.</p></div>
            <code>npm run provision-admin -- {email}</code>
            <a className="admin-primary-button" href="/admin/login">Continue to admin login <ArrowRight size={16} /></a>
          </div>}

          <div className="admin-registration-footer">
            {step !== 'complete' && <a className="admin-back-link" href="/admin/login"><ArrowLeft size={13} /> Already registered? Sign in</a>}
            {step === 'complete' && <a className="admin-back-link" href="/">← Back to the resort website</a>}
          </div>
        </div>
      </section>
    </main>
  )
}

export default AdminRegister
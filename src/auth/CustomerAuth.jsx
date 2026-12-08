import { useState } from 'react'
import { ArrowLeft, ArrowRight, Check, MailCheck, PhoneCall } from 'lucide-react'
import { adminJson } from '../admin/adminApi'
import { getCustomerReturnPath, saveCustomerSession } from './customerSession'
import '../admin/Admin.css'

const emptyRegistration = { name: '', email: '', country: '', phone: '', password: '', confirmPassword: '' }

function CustomerAuth({ mode }) {
  const [details, setDetails] = useState(emptyRegistration)
  const [email, setEmail] = useState('')
  const [otp, setOtp] = useState('')
  const [step, setStep] = useState(mode === 'register' ? 'register' : 'login')
  const [password, setPassword] = useState('')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const returnPath = getCustomerReturnPath()
  const returnQuery = returnPath === '/' ? '' : `?returnTo=${encodeURIComponent(returnPath)}`

  function updateDetails(event) {
    setDetails((current) => ({ ...current, [event.target.name]: event.target.value }))
    setError('')
    setMessage('')
  }

  async function login(event) {
    event.preventDefault()
    setIsSubmitting(true)
    setError('')
    setMessage('')
    try {
      const result = await adminJson('/api/auth/login', null, {
        method: 'POST',
        body: JSON.stringify({ email: email.trim().toLowerCase(), password })
      })
      saveCustomerSession(result)
      window.location.assign(returnPath)
    } catch (requestError) {
      setError(requestError.message || 'Unable to sign in.')
    } finally {
      setIsSubmitting(false)
    }
  }

  async function register(event) {
    event.preventDefault()
    if (details.password !== details.confirmPassword) {
      setError('The passwords do not match.')
      return
    }
    if (details.password.length < 8 || details.password.length > 128) {
      setError('Password must be between 8 and 128 characters.')
      return
    }

    setIsSubmitting(true)
    setError('')
    setMessage('')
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
      setEmail(result.email || details.email.trim().toLowerCase())
      setPassword(details.password)
      setDetails((current) => ({ ...current, password: '', confirmPassword: '' }))
      setStep('email')
      setMessage(result.message || 'Account created. Check your email for the verification code.')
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
      setMessage(result.message || 'If your account needs verification, a new code will be sent.')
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
      setError(requestError.message || 'Unable to send the phone code.')
    } finally {
      setIsSubmitting(false)
    }
  }

  async function verifyPhone(event) {
    event.preventDefault()
    setIsSubmitting(true)
    setError('')
    setMessage('')
    let phoneVerified = false
    try {
      const result = await adminJson('/api/auth/verify-phone', null, {
        method: 'POST',
        body: JSON.stringify({ email, otp: otp.trim() })
      })
      phoneVerified = true
      setMessage(result.message || 'Phone verified. Signing you in…')
      setOtp('')
      const loginResult = await adminJson('/api/auth/login', null, {
        method: 'POST',
        body: JSON.stringify({ email, password })
      })
      saveCustomerSession(loginResult)
      window.location.assign(returnPath)
    } catch (requestError) {
      if (phoneVerified) setStep('complete')
      setError(requestError.message || (phoneVerified ? 'Your account is verified. Please sign in to continue.' : 'Unable to verify the phone code.'))
    } finally {
      setIsSubmitting(false)
    }
  }

  const title = step === 'login'
    ? 'Sign in to your account'
    : step === 'register'
      ? 'Create your account'
      : step === 'email'
        ? 'Verify your email'
        : step === 'phone-start'
          ? 'Verify your phone'
          : step === 'phone'
            ? 'Enter your phone code'
            : 'Account verified'

  return (
    <main className="admin-login-page customer-auth-page">
      <aside className="admin-login-brand-panel">
        <a className="admin-brand-link" href="/"><span className="admin-brand-seal">RR</span><span>ROYAL ROCK<small>RETREAT · MAGADI</small></span></a>
        <div className="admin-login-message"><p className="admin-overline">A WELCOME THAT FEELS PERSONAL</p><h1>Your retreat<br />begins <em>here.</em></h1><p>Sign in or create an account to manage your details and continue with a booking request.</p></div>
        <span className="admin-login-location">MAGADI · KARNATAKA</span>
      </aside>

      <section className="admin-login-main">
        <div className="customer-auth-card">
          <div className="admin-registration-heading">
            <p className="admin-overline">GUEST ACCOUNT</p>
            <h2>{title}</h2>
            {['email', 'phone-start', 'phone'].includes(step) && <p className="admin-form-intro">Verification for <strong>{email}</strong></p>}
          </div>

          {step === 'login' && <form className="admin-registration-form" onSubmit={login}>
            <label htmlFor="customer-login-email">Email address</label>
            <input id="customer-login-email" type="email" autoComplete="username" required value={email} onChange={(event) => { setEmail(event.target.value); setError('') }} />
            <label htmlFor="customer-login-password">Password</label>
            <input id="customer-login-password" type="password" autoComplete="current-password" required value={password} onChange={(event) => { setPassword(event.target.value); setError('') }} />
            {error && <p className="admin-form-error" role="alert">{error}</p>}
            <button type="submit" className="admin-primary-button" disabled={isSubmitting}>{isSubmitting ? 'Signing in…' : <>Sign in <ArrowRight size={16} /></>}</button>
          </form>}

          {step === 'register' && <form className="admin-registration-form" onSubmit={register}>
            <label htmlFor="customer-name">Full name</label>
            <input id="customer-name" name="name" autoComplete="name" minLength="2" maxLength="80" required value={details.name} onChange={updateDetails} />
            <label htmlFor="customer-email">Email address</label>
            <input id="customer-email" name="email" type="email" autoComplete="email" required value={details.email} onChange={updateDetails} />
            <label htmlFor="customer-country">Country / region</label>
            <input id="customer-country" name="country" autoComplete="country-name" required value={details.country} onChange={updateDetails} />
            <label htmlFor="customer-phone">Phone number with country code</label>
            <input id="customer-phone" name="phone" type="tel" autoComplete="tel" placeholder="+91 98765 43210" required value={details.phone} onChange={updateDetails} />
            <label htmlFor="customer-password">Password <span>8–128 characters</span></label>
            <input id="customer-password" name="password" type="password" autoComplete="new-password" minLength="8" maxLength="128" required value={details.password} onChange={updateDetails} />
            <label htmlFor="customer-confirm-password">Confirm password</label>
            <input id="customer-confirm-password" name="confirmPassword" type="password" autoComplete="new-password" minLength="8" maxLength="128" required value={details.confirmPassword} onChange={updateDetails} />
            <p className="admin-registration-note">Creating an account does not reserve a stay.</p>
            {error && <p className="admin-form-error" role="alert">{error}</p>}
            {message && <p className="admin-form-success" role="status">{message}</p>}
            <button type="submit" className="admin-primary-button" disabled={isSubmitting}>{isSubmitting ? 'Creating account…' : <>Create account <ArrowRight size={16} /></>}</button>
          </form>}

          {step === 'email' && <form className="admin-registration-form" onSubmit={verifyEmail}>
            <div className="admin-verification-icon"><MailCheck size={23} /></div>
            <p className="admin-verification-copy">Enter the six-digit code sent to your email address.</p>
            <label htmlFor="customer-email-otp">Email verification code</label>
            <input id="customer-email-otp" className="admin-otp-input" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength="6" required value={otp} onChange={(event) => setOtp(event.target.value.replace(/\D/g, '').slice(0, 6))} />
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
            <label htmlFor="customer-phone-otp">Phone verification code</label>
            <input id="customer-phone-otp" className="admin-otp-input" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength="6" required value={otp} onChange={(event) => setOtp(event.target.value.replace(/\D/g, '').slice(0, 6))} />
            {error && <p className="admin-form-error" role="alert">{error}</p>}
            {message && <p className="admin-form-success" role="status">{message}</p>}
            <button type="submit" className="admin-primary-button" disabled={isSubmitting || otp.length !== 6}>{isSubmitting ? 'Verifying…' : <>Verify phone <ArrowRight size={16} /></>}</button>
          </form>}

          {step === 'complete' && <div className="admin-registration-form">
            <div className="admin-verification-icon complete"><Check size={22} /></div>
            <p className="admin-form-success" role="status">Your email and phone are verified. Sign in to continue.</p>
            {error && <p className="admin-form-error" role="alert">{error}</p>}
            <a className="admin-primary-button" href={`/login${returnQuery}`}>Continue to sign in <ArrowRight size={16} /></a>
          </div>}

          <div className="admin-registration-footer">
            {step === 'login' && <p className="admin-register-prompt">New to Royal Rock? <a href={`/register${returnQuery}`}>Create an account</a></p>}
            {step === 'register' && <p className="admin-register-prompt">Already registered? <a href={`/login${returnQuery}`}>Sign in</a></p>}
            {['email', 'phone-start', 'phone'].includes(step) && <a className="admin-back-link" href={`/login${returnQuery}`}><ArrowLeft size={13} /> Return to sign in</a>}
            {(step === 'login' || step === 'register') && <a className="admin-back-link" href="/">← Back to the resort website</a>}
          </div>
        </div>
      </section>
    </main>
  )
}

export default CustomerAuth
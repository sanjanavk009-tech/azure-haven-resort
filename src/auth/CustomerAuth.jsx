import { useState } from 'react'
import { ArrowLeft, ArrowRight, Check, MailCheck, PhoneCall } from 'lucide-react'
import { adminJson } from '../admin/adminApi'
import { getCustomerReturnPath, saveCustomerSession } from './customerSession'
import { getCustomerApiError, useLanguage } from '../i18n'
import '../admin/Admin.css'

const emptyRegistration = { name: '', email: '', country: '', phone: '', password: '', confirmPassword: '' }

function CustomerAuth({ mode }) {
  const { t } = useLanguage()
  const [details, setDetails] = useState(emptyRegistration)
  const [email, setEmail] = useState('')
  const [otp, setOtp] = useState('')
  const [step, setStep] = useState(mode === 'register' ? 'register' : 'login')
  const [password, setPassword] = useState('')
  const [verificationToken, setVerificationToken] = useState('')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [canResumeVerification, setCanResumeVerification] = useState(false)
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
      setError(getCustomerApiError(requestError, t, 'auth.loginError'))
      setCanResumeVerification(requestError.code === 'VERIFICATION_REQUIRED' || requestError.status === 403)
    } finally {
      setIsSubmitting(false)
    }
  }

  async function register(event) {
    event.preventDefault()
    if (details.password !== details.confirmPassword) {
      setError(t('auth.passwordsMismatch'))
      return
    }
    if (details.password.length < 8 || details.password.length > 128) {
      setError(t('auth.passwordLength'))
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
      setVerificationToken(result.verificationToken || '')
      setDetails((current) => ({ ...current, password: '', confirmPassword: '' }))
      setStep('email')
      setMessage(t('auth.accountCreated'))
    } catch (requestError) {
      setError(getCustomerApiError(requestError, t, 'auth.registerError'))
      if (requestError.status === 409) {
        setEmail(details.email.trim().toLowerCase())
        setPassword(details.password)
        setStep('duplicate')
      } else if (['EMAIL_SERVICE_NOT_CONFIGURED', 'EMAIL_DELIVERY_FAILED'].includes(requestError.code)) {
        setEmail(details.email.trim().toLowerCase())
        setPassword(details.password)
        setStep('resume')
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  async function resumeVerification(event) {
    event.preventDefault()
    setIsSubmitting(true)
    setError('')
    setMessage('')
    try {
      const result = await adminJson('/api/auth/resume-verification', null, {
        method: 'POST',
        body: JSON.stringify({ email: email.trim().toLowerCase(), password })
      })
      setVerificationToken(result.verificationToken || '')
      setCanResumeVerification(false)
      setOtp('')
      setStep(result.nextStep === 'phone' ? 'phone-start' : result.nextStep)
      setMessage(result.nextStep === 'email'
        ? t('auth.emailCodeSent')
        : result.nextStep === 'phone'
          ? t('auth.phoneVerifiedCopy')
          : t('auth.accountAlreadyVerified'))
    } catch (requestError) {
      setError(getCustomerApiError(requestError, t, 'auth.resumeError'))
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
      await adminJson('/api/auth/verify-email', null, {
        method: 'POST',
        body: JSON.stringify({ email, otp: otp.trim() })
      })
      setMessage(t('auth.emailVerified'))
      setOtp('')
      setStep('phone-start')
    } catch (requestError) {
      setError(getCustomerApiError(requestError, t, 'auth.verificationError'))
    } finally {
      setIsSubmitting(false)
    }
  }

  async function resendEmailCode() {
    setIsSubmitting(true)
    setError('')
    setMessage('')
    try {
      await adminJson('/api/auth/resend-registration-otp', null, {
        method: 'POST',
        body: JSON.stringify({ email, verificationToken })
      })
      setMessage(t('auth.emailCodeSent'))
    } catch (requestError) {
      setError(getCustomerApiError(requestError, t, 'auth.resendError'))
      if (requestError.code === 'VERIFICATION_SESSION_EXPIRED') setStep('resume')
    } finally {
      setIsSubmitting(false)
    }
  }

  async function sendPhoneCode() {
    setIsSubmitting(true)
    setError('')
    setMessage('')
    try {
      await adminJson('/api/auth/send-phone-otp', null, {
        method: 'POST',
        body: JSON.stringify({ email, verificationToken })
      })
      setMessage(t('auth.phoneCodeSent'))
      setStep('phone')
    } catch (requestError) {
      setError(getCustomerApiError(requestError, t, 'auth.phoneSendError'))
      if (requestError.code === 'VERIFICATION_SESSION_EXPIRED') setStep('resume')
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
      await adminJson('/api/auth/verify-phone', null, {
        method: 'POST',
        body: JSON.stringify({ email, otp: otp.trim() })
      })
      phoneVerified = true
      setMessage(t('auth.phoneVerified'))
      setOtp('')
      const loginResult = await adminJson('/api/auth/login', null, {
        method: 'POST',
        body: JSON.stringify({ email, password })
      })
      saveCustomerSession(loginResult)
      window.location.assign(returnPath)
    } catch (requestError) {
      if (phoneVerified) setStep('complete')
      setError(phoneVerified
        ? t('auth.accountVerifiedSignIn')
        : getCustomerApiError(requestError, t, 'auth.phoneVerifyError'))
    } finally {
      setIsSubmitting(false)
    }
  }

  const title = t({
    login: 'auth.loginTitle',
    register: 'auth.registerTitle',
    email: 'auth.emailTitle',
    'phone-start': 'auth.phoneStartTitle',
    phone: 'auth.phoneTitle',
    resume: 'auth.resumeTitle',
    duplicate: 'auth.duplicateTitle',
    complete: 'auth.completeTitle'
  }[step])

  return (
    <main className="admin-login-page customer-auth-page">
      <aside className="admin-login-brand-panel">
        <a className="admin-brand-link" href="/"><span className="admin-brand-seal">RR</span><span>ROYAL ROCK<small>RETREAT · MAGADI</small></span></a>
        <div className="admin-login-message"><p className="admin-overline">{t('auth.brandWelcome')}</p><h1>{t('auth.brandTitle')}</h1><p>{t('auth.brandDescription')}</p></div>
        <span className="admin-login-location">{t('auth.location')}</span>
      </aside>

      <section className="admin-login-main">
        <div className="customer-auth-card">
          <div className="admin-registration-heading">
            <p className="admin-overline">{t('auth.overline')}</p>
            <h2>{title}</h2>
            {['email', 'phone-start', 'phone'].includes(step) && <p className="admin-form-intro">{t('auth.verificationFor')} <strong>{email}</strong></p>}
          </div>

          {step === 'login' && <form className="admin-registration-form" onSubmit={login}>
            <label htmlFor="customer-login-email">{t('auth.emailAddress')}</label>
            <input id="customer-login-email" type="email" autoComplete="username" required value={email} onChange={(event) => { setEmail(event.target.value); setError(''); setCanResumeVerification(false) }} />
            <label htmlFor="customer-login-password">{t('auth.password')}</label>
            <input id="customer-login-password" type="password" autoComplete="current-password" required value={password} onChange={(event) => { setPassword(event.target.value); setError(''); setCanResumeVerification(false) }} />
            {error && <p className="admin-form-error" role="alert">{error}</p>}
            {canResumeVerification && <button type="button" className="admin-secondary-button" onClick={() => { setStep('resume'); setError('') }}>{t('auth.resumeVerification')}</button>}
            <button type="submit" className="admin-primary-button" disabled={isSubmitting}>{isSubmitting ? t('auth.signingIn') : <>{t('auth.signIn')} <ArrowRight size={16} /></>}</button>
          </form>}

          {step === 'register' && <form className="admin-registration-form" onSubmit={register}>
            <label htmlFor="customer-name">{t('auth.fullName')}</label>
            <input id="customer-name" name="name" autoComplete="name" minLength="2" maxLength="80" required value={details.name} onChange={updateDetails} />
            <label htmlFor="customer-email">{t('auth.emailAddress')}</label>
            <input id="customer-email" name="email" type="email" autoComplete="email" required value={details.email} onChange={updateDetails} />
            <label htmlFor="customer-country">{t('auth.country')}</label>
            <input id="customer-country" name="country" autoComplete="country-name" required value={details.country} onChange={updateDetails} />
            <label htmlFor="customer-phone">{t('auth.phoneNumber')}</label>
            <input id="customer-phone" name="phone" type="tel" autoComplete="tel" placeholder={t('auth.phonePlaceholder')} required value={details.phone} onChange={updateDetails} />
            <label htmlFor="customer-password">{t('auth.password')} <span>{t('auth.passwordHint')}</span></label>
            <input id="customer-password" name="password" type="password" autoComplete="new-password" minLength="8" maxLength="128" required value={details.password} onChange={updateDetails} />
            <label htmlFor="customer-confirm-password">{t('auth.confirmPassword')}</label>
            <input id="customer-confirm-password" name="confirmPassword" type="password" autoComplete="new-password" minLength="8" maxLength="128" required value={details.confirmPassword} onChange={updateDetails} />
            <p className="admin-registration-note">{t('auth.accountDisclaimer')}</p>
            {error && <p className="admin-form-error" role="alert">{error}</p>}
            {message && <p className="admin-form-success" role="status">{message}</p>}
            <button type="submit" className="admin-primary-button" disabled={isSubmitting}>{isSubmitting ? t('auth.creatingAccount') : <>{t('auth.createAccount')} <ArrowRight size={16} /></>}</button>
          </form>}

          {step === 'duplicate' && <div className="admin-registration-form">
            <p className="admin-form-error" role="alert">{error}</p>
            <p className="admin-verification-copy">{t('auth.duplicateHelp')}</p>
            <button type="button" className="admin-primary-button" onClick={() => { setStep('resume'); setError('') }}>{t('auth.resumeVerification')} <ArrowRight size={16} /></button>
            <a className="admin-back-link" href={`/login${returnQuery}`}>{t('auth.signIn')}</a>
            <button type="button" className="admin-secondary-button" onClick={() => { setStep('register'); setError('') }}>{t('auth.useDifferentDetails')}</button>
          </div>}

          {step === 'resume' && <form className="admin-registration-form" onSubmit={resumeVerification}>
            <p className="admin-verification-copy">{t('auth.resumeCopy')}</p>
            <label htmlFor="resume-email">{t('auth.emailAddress')}</label>
            <input id="resume-email" type="email" autoComplete="username" required value={email} onChange={(event) => setEmail(event.target.value)} />
            <label htmlFor="resume-password">{t('auth.password')}</label>
            <input id="resume-password" type="password" autoComplete="current-password" required value={password} onChange={(event) => setPassword(event.target.value)} />
            {error && <p className="admin-form-error" role="alert">{error}</p>}
            <button type="submit" className="admin-primary-button" disabled={isSubmitting}>{isSubmitting ? t('auth.resumingVerification') : <>{t('auth.resumeVerification')} <ArrowRight size={16} /></>}</button>
            <a className="admin-back-link" href={`/login${returnQuery}`}>{t('auth.returnSignIn')}</a>
            <a className="admin-back-link" href={`/register${returnQuery}`}>{t('auth.useDifferentDetails')}</a>
          </form>}

          {step === 'email' && <form className="admin-registration-form" onSubmit={verifyEmail}>
            <div className="admin-verification-icon"><MailCheck size={23} /></div>
            <p className="admin-verification-copy">{t('auth.emailCodeCopy')}</p>
            <label htmlFor="customer-email-otp">{t('auth.emailCode')}</label>
            <input id="customer-email-otp" className="admin-otp-input" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength="6" required value={otp} onChange={(event) => setOtp(event.target.value.replace(/\D/g, '').slice(0, 6))} />
            {error && <p className="admin-form-error" role="alert">{error}</p>}
            {message && <p className="admin-form-success" role="status">{message}</p>}
            <button type="submit" className="admin-primary-button" disabled={isSubmitting || otp.length !== 6}>{isSubmitting ? t('auth.verifying') : <>{t('auth.verifyEmail')} <ArrowRight size={16} /></>}</button>
            <button type="button" className="admin-secondary-button" onClick={resendEmailCode} disabled={isSubmitting}>{t('auth.resendEmail')}</button>
          </form>}

          {step === 'phone-start' && <div className="admin-registration-form">
            <div className="admin-verification-icon"><PhoneCall size={22} /></div>
            <p className="admin-verification-copy">{t('auth.phoneVerifiedCopy')}</p>
            {message && <p className="admin-form-success" role="status">{message}</p>}
            {error && <p className="admin-form-error" role="alert">{error}</p>}
            <button type="button" className="admin-primary-button" onClick={sendPhoneCode} disabled={isSubmitting}>{isSubmitting ? t('auth.sendingCode') : <>{t('auth.sendPhoneCode')} <ArrowRight size={16} /></>}</button>
          </div>}

          {step === 'phone' && <form className="admin-registration-form" onSubmit={verifyPhone}>
            <div className="admin-verification-icon"><PhoneCall size={22} /></div>
            <p className="admin-verification-copy">{t('auth.phoneCodeCopy')}</p>
            <label htmlFor="customer-phone-otp">{t('auth.phoneCode')}</label>
            <input id="customer-phone-otp" className="admin-otp-input" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength="6" required value={otp} onChange={(event) => setOtp(event.target.value.replace(/\D/g, '').slice(0, 6))} />
            {error && <p className="admin-form-error" role="alert">{error}</p>}
            {message && <p className="admin-form-success" role="status">{message}</p>}
            <button type="submit" className="admin-primary-button" disabled={isSubmitting || otp.length !== 6}>{isSubmitting ? t('auth.verifying') : <>{t('auth.verifyPhone')} <ArrowRight size={16} /></>}</button>
            <button type="button" className="admin-secondary-button" onClick={sendPhoneCode} disabled={isSubmitting}>{isSubmitting ? t('auth.sendingCode') : t('auth.resendPhone')}</button>
          </form>}

          {step === 'complete' && <div className="admin-registration-form">
            <div className="admin-verification-icon complete"><Check size={22} /></div>
            <p className="admin-form-success" role="status">{t('auth.verifiedCopy')}</p>
            {error && <p className="admin-form-error" role="alert">{error}</p>}
            <a className="admin-primary-button" href={`/login${returnQuery}`}>{t('auth.continueSignIn')} <ArrowRight size={16} /></a>
          </div>}

          <div className="admin-registration-footer">
            {step === 'login' && <p className="admin-register-prompt">{t('auth.newToRoyalRock')} <a href={`/register${returnQuery}`}>{t('auth.registerLink')}</a></p>}
            {step === 'register' && <p className="admin-register-prompt">{t('auth.alreadyRegistered')} <a href={`/login${returnQuery}`}>{t('auth.signIn')}</a></p>}
            {['email', 'phone-start', 'phone'].includes(step) && <a className="admin-back-link" href={`/login${returnQuery}`}><ArrowLeft size={13} /> {t('auth.returnSignIn')}</a>}
            {(step === 'login' || step === 'register') && <a className="admin-back-link" href="/">{t('auth.backToWebsite')}</a>}
          </div>
        </div>
      </section>
    </main>
  )
}

export default CustomerAuth
import { useEffect, useState } from 'react'
import { ChevronRight, LoaderCircle, ShieldCheck } from 'lucide-react'
import { AdminApiError, ADMIN_TOKEN_KEY, adminJson } from './adminApi'
import AdminWorkspace from './AdminWorkspace'
import './Admin.css'

function AdminApp() {
  const [token, setToken] = useState(() => sessionStorage.getItem(ADMIN_TOKEN_KEY))
  const [authState, setAuthState] = useState(() => sessionStorage.getItem(ADMIN_TOKEN_KEY) ? 'checking' : 'login')
  const [authError, setAuthError] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [validationKey, setValidationKey] = useState(0)
  const [initialStats, setInitialStats] = useState(null)
  const [displayName, setDisplayName] = useState('Resort administrator')

  useEffect(() => {
    if (!token) return undefined

    let active = true
    adminJson('/api/admin/stats', token)
      .then((data) => {
        if (!active) return
        setInitialStats(data.stats)
        setAuthState('dashboard')
      })
      .catch((error) => {
        if (!active) return
        if (error.status === 401 || error.status === 403) {
          sessionStorage.removeItem(ADMIN_TOKEN_KEY)
          setToken(null)
          setAuthState('login')
          setAuthError(error.status === 403 ? 'This account does not have administrator access.' : 'Your session expired. Sign in again.')
        } else {
          setAuthError(error.message)
          setAuthState('unavailable')
        }
      })
    return () => { active = false }
  }, [token, validationKey])

  async function handleLogin(event) {
    event.preventDefault()
    setIsSubmitting(true)
    setAuthError('')
    try {
      const login = await adminJson('/api/auth/login', null, {
        method: 'POST',
        body: JSON.stringify({ email: email.trim(), password })
      })
      if (!login.token) throw new AdminApiError('The login response did not include a session token.')

      const accessCheck = await adminJson('/api/admin/stats', login.token)
      sessionStorage.setItem(ADMIN_TOKEN_KEY, login.token)
      setToken(login.token)
      setInitialStats(accessCheck.stats)
      setDisplayName(login.user?.name || 'Resort administrator')
      setPassword('')
      setAuthState('checking')
    } catch (error) {
      setAuthError(error.status === 403
        ? 'This account does not have administrator access.'
        : error.message || 'Unable to sign in.')
    } finally {
      setIsSubmitting(false)
    }
  }

  function logout(message = '') {
    sessionStorage.removeItem(ADMIN_TOKEN_KEY)
    setToken(null)
    setInitialStats(null)
    setPassword('')
    setAuthError(message)
    setAuthState('login')
  }

  if (authState === 'checking') {
    return <main className="admin-loading"><LoaderCircle className="admin-spinner" size={24} /><span>Verifying administrator access</span></main>
  }

  if (authState === 'unavailable') {
    return <main className="admin-message-page"><section><ShieldCheck size={25} /><p className="admin-overline">ROYAL ROCK RETREAT</p><h1>Dashboard unavailable</h1><p>{authError}</p><button className="admin-primary-button" type="button" onClick={() => { setAuthState('checking'); setValidationKey((key) => key + 1) }}>Retry connection</button><a href="/">Return to the public website</a></section></main>
  }

  if (authState === 'login') {
    return (
      <main className="admin-login-page">
        <aside className="admin-login-brand-panel">
          <a className="admin-brand-link" href="/"><span className="admin-brand-seal">RR</span><span>ROYAL ROCK<small>RETREAT · MAGADI</small></span></a>
          <div><p className="admin-overline">RESORT MANAGEMENT</p><h1>Welcome back<br />to <em>Royal Rock.</em></h1><p>Sign in with your verified administrator account to review guest enquiries and booking requests.</p></div>
          <span className="admin-login-location">MAGADI · KARNATAKA</span>
        </aside>
        <section className="admin-login-main">
          <form className="admin-login-form" onSubmit={handleLogin}>
            <p className="admin-overline">STAFF ACCESS</p><h2>Administrator sign in</h2>            <p className="admin-form-intro">Use the email and password provisioned for administrator access.</p>
            <label htmlFor="admin-email">Email address</label><input id="admin-email" type="email" autoComplete="username" required value={email} onChange={(event) => setEmail(event.target.value)} />
            <label htmlFor="admin-password">Password</label><input id="admin-password" type="password" autoComplete="current-password" required value={password} onChange={(event) => setPassword(event.target.value)} />
            {authError && <p className="admin-form-error" role="alert">{authError}</p>}
            <button type="submit" className="admin-primary-button" disabled={isSubmitting}>{isSubmitting ? <><LoaderCircle size={16} className="admin-spinner" /> Verifying access…</> : <>Sign in <ChevronRight size={16} /></>}</button>
            <p className="admin-register-prompt">Administrator accounts are provisioned by an authorized operator. Self-registration is disabled.</p>
            <a className="admin-back-link" href="/">← Back to the resort website</a>
          </form>
        </section>
      </main>
    )
  }

  return <AdminWorkspace token={token} initialStats={initialStats} displayName={displayName} onLogout={logout} />
}

export default AdminApp
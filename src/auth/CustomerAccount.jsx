import { clearCustomerSession, CUSTOMER_TOKEN_KEY, getCustomerProfile } from './customerSession'

function CustomerAccount() {
  const token = sessionStorage.getItem(CUSTOMER_TOKEN_KEY)
  const profile = getCustomerProfile()

  function signOut() {
    clearCustomerSession()
    window.location.assign('/')
  }

  if (!token || !profile) {
    return <main className="customer-account-page"><section><p className="admin-overline">GUEST ACCOUNT</p><h1>Sign in to view your account.</h1><a className="admin-primary-button" href="/login?returnTo=%2Faccount">Sign in</a></section></main>
  }

  return (
    <main className="customer-account-page">
      <header className="customer-booking-header"><a className="admin-brand-link" href="/"><span className="admin-brand-seal">RR</span><span>ROYAL ROCK<small>RETREAT · MAGADI</small></span></a><button type="button" className="admin-secondary-button" onClick={signOut}>Sign out</button></header>
      <section className="customer-account-card"><p className="admin-overline">GUEST ACCOUNT</p><h1>Your details</h1><dl><div><dt>Full name</dt><dd>{profile.name || '—'}</dd></div><div><dt>Email address</dt><dd>{profile.email || '—'}</dd></div><div><dt>Phone</dt><dd>{profile.phone || '—'}</dd></div><div><dt>Country / region</dt><dd>{profile.country || '—'}</dd></div></dl><a className="admin-primary-button" href="/#booking">Plan a stay</a></section>
    </main>
  )
}

export default CustomerAccount
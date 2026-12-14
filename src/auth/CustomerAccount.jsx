import { clearCustomerSession, CUSTOMER_TOKEN_KEY, getCustomerProfile } from './customerSession'
import { useLanguage } from '../i18n'

function CustomerAccount() {
  const { t } = useLanguage()
  const token = sessionStorage.getItem(CUSTOMER_TOKEN_KEY)
  const profile = getCustomerProfile()

  function signOut() {
    clearCustomerSession()
    window.location.assign('/')
  }

  if (!token || !profile) {
    return <main className="customer-account-page"><section><p className="admin-overline">{t('account.overline')}</p><h1>{t('account.signInTitle')}</h1><a className="admin-primary-button" href="/login?returnTo=%2Faccount">{t('account.signIn')}</a></section></main>
  }

  return (
    <main className="customer-account-page">
      <header className="customer-booking-header"><a className="admin-brand-link" href="/"><span className="admin-brand-seal">RR</span><span>ROYAL ROCK<small>RETREAT · MAGADI</small></span></a><button type="button" className="admin-secondary-button" onClick={signOut}>{t('account.signOut')}</button></header>
      <section className="customer-account-card"><p className="admin-overline">{t('account.overline')}</p><h1>{t('account.title')}</h1><dl><div><dt>{t('account.name')}</dt><dd>{profile.name || '—'}</dd></div><div><dt>{t('account.email')}</dt><dd>{profile.email || '—'}</dd></div><div><dt>{t('account.phone')}</dt><dd>{profile.phone || '—'}</dd></div><div><dt>{t('account.country')}</dt><dd>{profile.country || '—'}</dd></div></dl><a className="admin-primary-button" href="/#booking">{t('account.planStay')}</a></section>
    </main>
  )
}

export default CustomerAccount
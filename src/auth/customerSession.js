export const CUSTOMER_TOKEN_KEY = 'royal-rock-customer-token'
export const CUSTOMER_PROFILE_KEY = 'royal-rock-customer-profile'
export const PENDING_BOOKING_KEY = 'royal-rock-pending-booking'

export function saveCustomerSession(loginResponse) {
  sessionStorage.setItem(CUSTOMER_TOKEN_KEY, loginResponse.token)
  if (loginResponse.user) {
    sessionStorage.setItem(CUSTOMER_PROFILE_KEY, JSON.stringify(loginResponse.user))
  }
}

export function clearCustomerSession() {
  sessionStorage.removeItem(CUSTOMER_TOKEN_KEY)
  sessionStorage.removeItem(CUSTOMER_PROFILE_KEY)
}

export function getCustomerProfile() {
  try {
    return JSON.parse(sessionStorage.getItem(CUSTOMER_PROFILE_KEY) || 'null')
  } catch {
    return null
  }
}

export function getCustomerReturnPath() {
  const requestedPath = new URLSearchParams(window.location.search).get('returnTo')
  return ['/booking/confirm', '/account'].includes(requestedPath) ? requestedPath : '/'
}
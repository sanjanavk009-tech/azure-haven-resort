export const CUSTOMER_TOKEN_KEY = 'royal-rock-customer-token'
export const CUSTOMER_PROFILE_KEY = 'royal-rock-customer-profile'
export const PENDING_BOOKING_KEY = 'royal-rock-pending-booking'

export function createRequestId() {
  if (typeof globalThis.crypto?.randomUUID === 'function') {
    return globalThis.crypto.randomUUID()
  }

  if (!globalThis.crypto?.getRandomValues) {
    throw new Error('Secure request IDs are not supported by this browser.')
  }

  const bytes = new Uint8Array(16)
  globalThis.crypto.getRandomValues(bytes)
  bytes[6] = (bytes[6] & 0x0f) | 0x40
  bytes[8] = (bytes[8] & 0x3f) | 0x80
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('')
}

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
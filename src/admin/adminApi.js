import { API_BASE_URL } from '../lib/api'

export const ADMIN_TOKEN_KEY = 'royal-rock-admin-token'

export class AdminApiError extends Error {
  constructor(message, status, code) {
    super(message)
    this.status = status
    this.code = code
  }
}

export async function adminJson(path, token, options = {}) {
  const headers = new Headers(options.headers || {})
  if (token) headers.set('Authorization', `Bearer ${token}`)
  if (options.body && !headers.has('Content-Type')) headers.set('Content-Type', 'application/json')

  let response
  try {
    response = await fetch(`${API_BASE_URL}${path}`, { ...options, headers })
  } catch {
    throw new AdminApiError('Could not reach the resort API. Check the backend connection.')
  }

  const contentType = response.headers.get('content-type') || ''
  const data = contentType.includes('application/json') ? await response.json() : null
  if (!response.ok) {
    throw new AdminApiError(data?.message || 'The request could not be completed.', response.status, data?.code)
  }
  if (!data) throw new AdminApiError('The API returned an unexpected response.')
  return data
}

export function parseRequestNotes(value) {
  const metadata = {}
  const message = []

  for (const line of String(value || '').split(/\r?\n/)) {
    const match = line.match(/^(Enquiry type|Adults|Children):\s*(.*)$/i)
    if (match) metadata[match[1].toLowerCase()] = match[2].trim()
    else if (line.trim()) message.push(line.trim())
  }

  return {
    enquiryType: metadata['enquiry type'] || 'Not specified',
    adults: metadata.adults || '—',
    children: metadata.children || '—',
    message: message.join('\n') || '—'
  }
}

export function formatAdminDate(value, includeTime = false) {
  if (!value) return '—'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return '—'
  return new Intl.DateTimeFormat('en-IN', includeTime
    ? { dateStyle: 'medium', timeStyle: 'short' }
    : { dateStyle: 'medium' }).format(date)
}
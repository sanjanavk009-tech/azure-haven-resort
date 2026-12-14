import { useEffect, useState } from 'react'
import {
  Activity,
  BedDouble,
  CalendarDays,
  Check,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  Clock3,
  Download,
  LayoutDashboard,
  LoaderCircle,
  LogOut,
  Menu,
  RefreshCw,
  Search,
  ShieldCheck,
  X
} from 'lucide-react'
import { API_BASE_URL } from '../lib/api'
import { adminJson, formatAdminDate, parseRequestNotes } from './adminApi'

const STATUSES = ['all', 'pending', 'confirmed', 'cancelled']
const EMPTY_FILTERS = { search: '', status: 'all', dateBasis: 'checkIn', dateFrom: '', dateTo: '' }

function statusLabel(status) {
  return status ? status.charAt(0).toUpperCase() + status.slice(1) : 'Not specified'
}

function makeQuery(filters, page, limit) {
  const query = new URLSearchParams({ status: filters.status })
  if (page) query.set('page', String(page))
  if (limit) query.set('limit', String(limit))
  if (filters.search) query.set('search', filters.search)
  if (filters.dateFrom) query.set(filters.dateBasis === 'createdAt' ? 'createdFrom' : 'checkInFrom', filters.dateFrom)
  if (filters.dateTo) query.set(filters.dateBasis === 'createdAt' ? 'createdTo' : 'checkInTo', filters.dateTo)
  return query.toString()
}

function AdminWorkspace({ token, initialStats, displayName, onLogout }) {
  const [view, setView] = useState('overview')
  const [navOpen, setNavOpen] = useState(false)
  const [stats, setStats] = useState(initialStats || { total: 0, totalEnquiries: 0, pendingEnquiries: 0, totalBookings: 0, pending: 0, confirmed: 0, cancelled: 0 })
  const [records, setRecords] = useState([])
  const [pagination, setPagination] = useState({ page: 1, limit: 20, total: 0, totalPages: 0 })
  const [page, setPage] = useState(1)
  const [limit, setLimit] = useState(20)
  const [formFilters, setFormFilters] = useState(EMPTY_FILTERS)
  const [filters, setFilters] = useState(EMPTY_FILTERS)
  const [refreshKey, setRefreshKey] = useState(0)
  const [statsLoading, setStatsLoading] = useState(false)
  const [listLoading, setListLoading] = useState(false)
  const [exporting, setExporting] = useState(false)
  const [statusUpdatingId, setStatusUpdatingId] = useState('')
  const [rejectingBookingId, setRejectingBookingId] = useState('')
  const [rejectionReason, setRejectionReason] = useState('')
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  useEffect(() => {
    let active = true
    adminJson('/api/admin/stats', token)
      .then((data) => { if (active) setStats(data.stats) })
      .catch((requestError) => {
        if (!active) return
        if (requestError.status === 401 || requestError.status === 403) onLogout('Your admin session expired or no longer has access. Sign in again.')
        else setError(requestError.message)
      })
      .finally(() => { if (active) setStatsLoading(false) })
    return () => { active = false }
  }, [token, refreshKey, onLogout])

  useEffect(() => {
    if (view === 'overview') return undefined
    let active = true
    const controller = new AbortController()
    adminJson(`/api/admin/${view}?${makeQuery(filters, page, limit)}`, token, { signal: controller.signal })
      .then((data) => {
        if (!active) return
        setRecords(data.data)
        setPagination(data.pagination)
      })
      .catch((requestError) => {
        if (!active || requestError.name === 'AbortError') return
        if (requestError.status === 401 || requestError.status === 403) onLogout('Your admin session expired or no longer has access. Sign in again.')
        else setError(requestError.message)
      })
      .finally(() => { if (active) setListLoading(false) })
    return () => { active = false; controller.abort() }
  }, [view, token, filters, page, limit, refreshKey, onLogout])

  function applyFilters(event) {
    event.preventDefault()
    setListLoading(true)
    setError('')
    setPage(1)
    setFilters({ ...formFilters })
  }

  function resetFilters() {
    setListLoading(true)
    setError('')
    setFormFilters({ ...EMPTY_FILTERS })
    setFilters({ ...EMPTY_FILTERS })
    setPage(1)
  }

  function navigate(nextView) {
    setView(nextView)
    setNavOpen(false)
    setError('')
    if (nextView !== 'overview') setListLoading(true)
    else setListLoading(false)
  }

  function refresh() {
    setError('')
    setNotice('')
    setStatsLoading(true)
    if (view !== 'overview') setListLoading(true)
    setRefreshKey((value) => value + 1)
  }

  async function updateBookingStatus(bookingId, status, reason = '') {
    setStatusUpdatingId(bookingId)
    setError('')
    setNotice('')
    try {
      const result = await adminJson(`/api/admin/bookings/${bookingId}/status`, token, {
        method: 'PATCH',
        body: JSON.stringify({ status, ...(reason ? { rejectionReason: reason } : {}) })
      })
      setNotice(result.booking.status === 'confirmed'
        ? 'Booking approved and confirmed.'
        : result.booking.status === 'cancelled'
          ? 'Booking rejected or cancelled.'
          : `Booking status updated to ${statusLabel(result.booking.status)}.`)
      setRejectingBookingId('')
      setRejectionReason('')
      setStatsLoading(true)
      if (view === 'bookings') setListLoading(true)
      setRefreshKey((value) => value + 1)
    } catch (requestError) {
      if (requestError.status === 401 || requestError.status === 403) {
        onLogout('Your admin session expired or no longer has access. Sign in again.')
      } else {
        setError(requestError.code === 'ROOM_UNAVAILABLE'
          ? 'Room unavailable for the selected dates.'
          : requestError.message || 'Unable to update the booking status.')
      }
    } finally {
      setStatusUpdatingId('')
    }
  }

  function startRejecting(bookingId) {
    setRejectingBookingId(bookingId)
    setRejectionReason('')
    setError('')
  }

  function cancelRejecting() {
    setRejectingBookingId('')
    setRejectionReason('')
  }

  async function downloadExcel() {
    setExporting(true)
    setError('')
    try {
      const response = await fetch(`${API_BASE_URL}/api/admin/${view}/export.xlsx?${makeQuery(filters)}`, {
        headers: { Authorization: `Bearer ${token}` }
      })
      if (response.status === 401 || response.status === 403) {
        onLogout('Your admin session expired or no longer has access. Sign in again.')
        return
      }
      if (!response.ok) {
        const type = response.headers.get('content-type') || ''
        const data = type.includes('application/json') ? await response.json() : null
        throw new Error(data?.message || 'Unable to download the Excel report.')
      }
      const file = URL.createObjectURL(await response.blob())
      const link = document.createElement('a')
      link.href = file
      link.download = `royal-rock-${view}-${new Date().toISOString().slice(0, 10)}.xlsx`
      document.body.appendChild(link)
      link.click()
      link.remove()
      URL.revokeObjectURL(file)
    } catch (downloadError) {
      setError(downloadError.message || 'Unable to download the Excel report.')
    } finally {
      setExporting(false)
    }
  }

  const isList = view !== 'overview'
  const title = view === 'overview' ? 'Overview' : view === 'enquiries' ? 'Guest enquiries' : 'Booking requests'

  return (
    <main className="admin-shell">
      {navOpen && <button type="button" className="admin-nav-scrim" aria-label="Close navigation" onClick={() => setNavOpen(false)} />}
      <aside className={`admin-sidebar ${navOpen ? 'is-open' : ''}`}>
        <a href="/" className="admin-sidebar-brand"><span className="admin-brand-seal">RR</span><span>ROYAL ROCK<small>RETREAT MANAGEMENT</small></span></a>
        <p className="admin-nav-label">WORKSPACE</p>
        <nav className="admin-nav" aria-label="Admin navigation">
          <button type="button" className={view === 'overview' ? 'active' : ''} aria-current={view === 'overview' ? 'page' : undefined} onClick={() => navigate('overview')}><LayoutDashboard size={17} /> Overview</button>
          <button type="button" className={view === 'enquiries' ? 'active' : ''} aria-current={view === 'enquiries' ? 'page' : undefined} onClick={() => navigate('enquiries')}><ClipboardList size={17} /> Enquiries <span>{stats.pendingEnquiries || 0}</span></button>
          <button type="button" className={view === 'bookings' ? 'active' : ''} aria-current={view === 'bookings' ? 'page' : undefined} onClick={() => navigate('bookings')}><BedDouble size={17} /> Bookings</button>
        </nav>
        <div className="admin-sidebar-bottom">
          <div className="admin-sidebar-account"><span className="admin-avatar">RR</span><span><strong>{displayName}</strong><small>Verified administrator</small></span></div>
          <button type="button" className="admin-logout-button" onClick={() => onLogout()}><LogOut size={16} /> Sign out</button>
          <a className="admin-return-link" href="/">← View public website</a>
        </div>
      </aside>

      <section className="admin-main">
        <header className="admin-topbar">
          <div className="admin-topbar-title"><button type="button" className="admin-mobile-menu" aria-label="Open navigation" onClick={() => setNavOpen(true)}><Menu size={19} /></button><div><p className="admin-overline">ROYAL ROCK RETREAT</p><h1>{title}</h1></div></div>
          <div className="admin-topbar-actions"><span className="admin-secure-label"><ShieldCheck size={15} /> Secure admin session</span><button type="button" className="admin-icon-button" title="Refresh" aria-label="Refresh data" onClick={refresh} disabled={statsLoading || listLoading}><RefreshCw size={16} className={statsLoading || listLoading ? 'is-spinning' : ''} /></button>{isList && <button type="button" className="admin-export-button" onClick={downloadExcel} disabled={exporting}><Download size={15} /> {exporting ? 'Preparing…' : 'Download Excel'}</button>}</div>
        </header>

        <div className="admin-content">
          {notice && <div className="admin-success-notice" role="status"><Check size={15} />{notice}<button type="button" aria-label="Dismiss confirmation" onClick={() => setNotice('')}><X size={15} /></button></div>}
          {error && <div className="admin-alert" role="alert"><span>{error}</span><button type="button" aria-label="Dismiss error" onClick={() => setError('')}><X size={15} /></button></div>}
          {view === 'overview' ? <Overview stats={stats} loading={statsLoading} onNavigate={navigate} /> : <>
            <div className="admin-list-heading"><div><p className="admin-overline">GUEST OPERATIONS</p><h2>{view === 'enquiries' ? 'Enquiry register' : 'Booking register'}</h2><p>Search and review records stored in the resort database.</p></div><span className="admin-total-count">{pagination.total} records</span></div>
            <form className="admin-filter-bar" onSubmit={applyFilters}>
              <label className="admin-search-field"><span>Search records</span><div><Search size={16} /><input type="search" value={formFilters.search} onChange={(event) => setFormFilters({ ...formFilters, search: event.target.value })} placeholder="Name, phone, email or room" /></div></label>
              <label><span>Status</span><select value={formFilters.status} onChange={(event) => setFormFilters({ ...formFilters, status: event.target.value })}>{STATUSES.map((status) => <option value={status} key={status}>{status === 'all' ? 'All statuses' : statusLabel(status)}</option>)}</select></label>
              <label><span>Date basis</span><select value={formFilters.dateBasis} onChange={(event) => setFormFilters({ ...formFilters, dateBasis: event.target.value })}><option value="checkIn">Stay date</option><option value="createdAt">Submitted date</option></select></label>
              <label><span>From</span><input type="date" value={formFilters.dateFrom} onChange={(event) => setFormFilters({ ...formFilters, dateFrom: event.target.value })} /></label>
              <label><span>To</span><input type="date" value={formFilters.dateTo} onChange={(event) => setFormFilters({ ...formFilters, dateTo: event.target.value })} /></label>
              <div className="admin-filter-actions"><button type="submit" className="admin-primary-button"><Search size={15} /> Apply</button><button type="button" className="admin-reset-button" onClick={resetFilters}>Reset</button></div>
            </form>
            <RecordTable
              view={view}
              records={records}
              loading={listLoading}
              statusUpdatingId={statusUpdatingId}
              rejectingBookingId={rejectingBookingId}
              rejectionReason={rejectionReason}
              onStatusChange={updateBookingStatus}
              onRejectStart={startRejecting}
              onRejectCancel={cancelRejecting}
              onRejectionReasonChange={setRejectionReason}
            />
            <div className="admin-pagination"><span>Showing {pagination.total ? (page - 1) * limit + 1 : 0}–{Math.min(page * limit, pagination.total)} of {pagination.total}</span><div><label htmlFor="admin-limit">Rows</label><select id="admin-limit" value={limit} onChange={(event) => { setListLoading(true); setLimit(Number(event.target.value)); setPage(1) }}><option value="10">10</option><option value="20">20</option><option value="50">50</option><option value="100">100</option></select><button type="button" aria-label="Previous page" disabled={page <= 1 || listLoading} onClick={() => { setListLoading(true); setPage((value) => Math.max(1, value - 1)) }}><ChevronLeft size={17} /></button><span>Page {page} of {Math.max(pagination.totalPages, 1)}</span><button type="button" aria-label="Next page" disabled={page >= pagination.totalPages || listLoading} onClick={() => { setListLoading(true); setPage((value) => value + 1) }}><ChevronRight size={17} /></button></div></div>
          </>}
        </div>
      </section>
    </main>
  )
}

function Overview({ stats, loading, onNavigate }) {
  const pending = Number(stats.pending || 0)
  const confirmed = Number(stats.confirmed || 0)
  const cancelled = Number(stats.cancelled || 0)
  const totalEnquiries = Number(stats.totalEnquiries ?? stats.total ?? 0)
  const totalBookings = Number(stats.totalBookings ?? (pending + confirmed + cancelled))
  const chartMax = Math.max(pending, confirmed, cancelled, 1)
  const cards = [
    { title: 'Total enquiries', value: totalEnquiries, note: 'Public visit and event enquiries', icon: ClipboardList, tone: 'moss' },
    { title: 'Total booking requests', value: totalBookings, note: 'Customer and guest stay requests', icon: BedDouble, tone: 'clay' },
    { title: 'Pending requests', value: pending, note: 'Booking requests awaiting confirmation', icon: Clock3, tone: 'gold' },
    { title: 'Confirmed bookings', value: confirmed, note: 'Marked confirmed in MongoDB', icon: Check, tone: 'forest' }
  ]

  return <>
    <div className="admin-welcome"><div><p className="admin-overline">GUEST OPERATIONS</p><h2>A clear view of <em>every request.</em></h2><p>Review enquiries, follow up with guests, and keep the stay register close at hand.</p></div><div className="admin-live-mark"><Activity size={17} /><span>LIVE FROM MONGODB</span></div></div>
    <div className="admin-stat-grid">{cards.map(({ title, value, note, icon: Icon, tone }) => <article className={`admin-stat-card tone-${tone}`} key={title}><div><span>{title}</span><Icon size={18} /></div><strong>{loading ? '—' : value.toLocaleString('en-IN')}</strong><small>{note}</small></article>)}</div>
    <div className="admin-overview-grid"><section className="admin-panel"><div className="admin-panel-heading"><div><p className="admin-overline">REQUEST OVERVIEW</p><h3>Booking status distribution</h3></div><CalendarDays size={18} /></div>{[['Pending', pending, 'pending'], ['Confirmed', confirmed, 'confirmed'], ['Cancelled', cancelled, 'cancelled']].map(([label, count, key]) => <div className="admin-chart-row" key={key}><div><span>{label}</span><strong>{count}</strong></div><div className="admin-chart-track"><span className={`chart-${key}`} style={{ width: `${count ? Math.max(count / chartMax * 100, 4) : 0}%` }} /></div></div>)}<p className="admin-chart-note">Booking status counts are separate from enquiry totals.</p></section><section className="admin-panel admin-quick-panel"><p className="admin-overline">QUICK ACCESS</p><h3>Pick up where you left off.</h3><button type="button" onClick={() => onNavigate('enquiries')}><ClipboardList size={18} /><span><strong>Review enquiries</strong><small>Search guest requests and messages</small></span><ChevronRight size={17} /></button><button type="button" onClick={() => onNavigate('bookings')}><BedDouble size={18} /><span><strong>View bookings</strong><small>Check stay dates and booking status</small></span><ChevronRight size={17} /></button></section></div>
    <p className="admin-data-note">Enquiries and bookings share the existing Booking collection. Adults, children and enquiry type appear when present in saved request notes.</p>
  </>
}

function RecordTable({
  view,
  records,
  loading,
  statusUpdatingId,
  rejectingBookingId,
  rejectionReason,
  onStatusChange,
  onRejectStart,
  onRejectCancel,
  onRejectionReasonChange
}) {
  if (loading) return <div className="admin-table-state"><LoaderCircle className="admin-spinner" size={22} /> Loading records…</div>
  if (!records.length) return <div className="admin-table-state admin-empty-state"><ClipboardList size={24} /><strong>No records found</strong><span>Try changing the search or filters.</span></div>
  return <div className="admin-table-scroll"><table className="admin-table">{view === 'enquiries' ? <EnquiryRows records={records} /> : <BookingRows
    records={records}
    statusUpdatingId={statusUpdatingId}
    rejectingBookingId={rejectingBookingId}
    rejectionReason={rejectionReason}
    onStatusChange={onStatusChange}
    onRejectStart={onRejectStart}
    onRejectCancel={onRejectCancel}
    onRejectionReasonChange={onRejectionReasonChange}
  />}</table></div>
}

function EnquiryRows({ records }) {
  return <><thead><tr><th>Guest</th><th>Contact</th><th>Enquiry type</th><th>Message</th><th>Submitted</th><th>Status</th></tr></thead><tbody>{records.map((record) => { const notes = parseRequestNotes(record.specialRequests); return <tr key={record._id}><td><strong>{record.name || '—'}</strong><small>{record.room || 'Accommodation not specified'}</small></td><td><a href={`tel:${record.phone || ''}`}>{record.phone || '—'}</a><a href={`mailto:${record.email || ''}`}>{record.email || '—'}</a></td><td>{notes.enquiryType}</td><td><span className="admin-message-cell" title={notes.message}>{notes.message}</span></td><td>{formatAdminDate(record.createdAt, true)}</td><td><StatusBadge status={record.status} /></td></tr> })}</tbody></>
}

function BookingRows({
  records,
  statusUpdatingId,
  rejectingBookingId,
  rejectionReason,
  onStatusChange,
  onRejectStart,
  onRejectCancel,
  onRejectionReasonChange
}) {
  return <>
    <thead><tr><th>Guest</th><th>Accommodation</th><th>Stay dates</th><th>Guests</th><th>Reference / requests</th><th>Submitted</th><th>Status / action</th></tr></thead>
    <tbody>{records.map((record) => {
      const notes = parseRequestNotes(record.specialRequests)
      const adults = record.adults ?? notes.adults
      const children = record.children ?? notes.children
      const specialRequests = notes.message === '—' ? '' : notes.message
      const adultLabel = String(adults) === '1' ? 'adult' : 'adults'
      const childLabel = String(children) === '1' ? 'child' : 'children'
      const isUpdating = statusUpdatingId === record._id
      const isRejecting = rejectingBookingId === record._id

      return <tr key={record._id}>
        <td><strong>{record.name || '—'}</strong><a href={`tel:${record.phone || ''}`}>{record.phone || '—'}</a><a href={`mailto:${record.email || ''}`}>{record.email || '—'}</a></td>
        <td>{record.room || '—'}</td>
        <td><strong>{formatAdminDate(record.checkIn)}</strong><small>to {formatAdminDate(record.checkOut)}</small></td>
        <td><strong>{record.guests ?? '—'} total</strong><small>{adults} {adultLabel} · {children} {childLabel}</small></td>
        <td>
          <strong>{record.requestReference || record._id}</strong>
          <small className="admin-booking-requests">{specialRequests || 'No special requests'}</small>
          {record.rejectionReason && <small className="admin-booking-rejection">Reason: {record.rejectionReason}</small>}
        </td>
        <td>{formatAdminDate(record.createdAt, true)}</td>
        <td>
          {record.status === 'pending'
            ? <div className="admin-decision-actions">
              <div className="admin-decision-buttons">
                <button type="button" className="admin-approve-button" disabled={isUpdating} onClick={() => onStatusChange(record._id, 'confirmed')}>Approve</button>
                <button type="button" className="admin-reject-button" disabled={isUpdating} onClick={() => onRejectStart(record._id)}>Reject</button>
              </div>
              {isUpdating && <span className="admin-status-saving">Saving…</span>}
              {isRejecting && <form className="admin-rejection-form" onSubmit={(event) => {
                event.preventDefault()
                onStatusChange(record._id, 'cancelled', rejectionReason.trim())
              }}>
                <label htmlFor={`rejection-reason-${record._id}`}>Rejection reason</label>
                <textarea
                  id={`rejection-reason-${record._id}`}
                  required
                  maxLength="1000"
                  value={rejectionReason}
                  disabled={isUpdating}
                  onChange={(event) => onRejectionReasonChange(event.target.value)}
                />
                <div>
                  <button type="submit" className="admin-reject-button" disabled={isUpdating || !rejectionReason.trim()}>Confirm reject</button>
                  <button type="button" className="admin-reset-button" disabled={isUpdating} onClick={onRejectCancel}>Keep pending</button>
                </div>
              </form>}
            </div>
            : <label className="admin-status-control">
              <span className="visually-hidden">Status for {record.name || 'booking'}</span>
              <select
                aria-label={`Booking status for ${record.name || record._id}`}
                value={record.status || 'pending'}
                disabled={isUpdating}
                onChange={(event) => onStatusChange(record._id, event.target.value)}
              >
                {STATUSES.filter((status) => status === record.status || status === 'confirmed' || status === 'cancelled').map((status) => <option value={status} key={status}>{statusLabel(status)}</option>)}
              </select>
              {isUpdating && <span className="admin-status-saving">Saving…</span>}
            </label>}
        </td>
      </tr>
    })}</tbody>
  </>
}

function StatusBadge({ status }) {
  return <span className={`admin-status-badge status-${status || 'unknown'}`}><span />{statusLabel(status)}</span>
}

export default AdminWorkspace
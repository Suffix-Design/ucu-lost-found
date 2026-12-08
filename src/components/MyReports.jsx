import { useState, useEffect } from 'react'
import { API } from '../api/api'

function MyReports({ onBack, onNavigate }) {
  const [reports, setReports] = useState([])
  const [filter, setFilter] = useState('all')
  const token = localStorage.getItem('token')
  const user = JSON.parse(localStorage.getItem('user') || 'null')

  useEffect(() => {
    const load = async () => {
      // 1. Try backend - fetch all items, keep only MINE
      try {
        const res = await fetch(`${API}/api/items`, {
          headers: { 'Authorization': `Bearer ${token}` }
        })
        const data = await res.json()
        if (Array.isArray(data)) {
          const mine = data
            .filter(r => String(r.user_id ?? r.ownerId ?? r.userId) === String(user?.id))
            .map(r => ({ ...r, type: (r.type || r.status || '').toLowerCase(), date: r.date || r.date_reported || r.created_at || '' }))
          setReports(mine)
          return
        }
      } catch {}
      // 2. Fallback - filter localStorage by my email
      const saved = JSON.parse(localStorage.getItem('myReports') || '[]')
      const mine = saved.filter(r => !r.ownerEmail || r.ownerEmail === user?.email || r.reportedBy === user?.name)
      setReports(mine)
    }
    load()
  }, [])

  const filtered = reports.filter((r) => {
    if (filter === 'all') return true
    if (filter === 'claimed') return ['claimed', 'returned', 'approved'].includes((r.status || '').toLowerCase())
    return (r.type || '').toLowerCase() === filter
  })

  const deleteReport = async (id) => {
    if (!window.confirm('Delete this report?')) return
    setReports(reports.filter(r => r.id !== id))
    try {
      await fetch(`${API}/api/items/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      })
    } catch {}
  }

  const lostCount = reports.filter(r => (r.type || '').toLowerCase() === 'lost').length
  const foundCount = reports.filter(r => (r.type || '').toLowerCase() === 'found').length
  const claimedCount = reports.filter(r => ['claimed', 'returned', 'approved'].includes((r.status || '').toLowerCase())).length

  return (
    <div className="uc-my-wrap">
      <div className="uc-my-card">
        <button className="uc-back" onClick={onBack}>← Back</button>
        <h2>My Reports 📋</h2>
        <p>All items YOU reported as lost or found.</p>
        {!token && <p style={{ color: 'red' }}>⚠️ Please login again — token missing. Logout → Login.</p>}

        <div className="uc-my-stats">
          <div className="uc-stat"><h3>{reports.length}</h3><span>Total</span></div>
          <div className="uc-stat red"><h3>{lostCount}</h3><span>🔴 Lost</span></div>
          <div className="uc-stat green"><h3>{foundCount}</h3><span>🟢 Found</span></div>
          <div className="uc-stat blue"><h3>{claimedCount}</h3><span>✅ Claimed</span></div>
        </div>

        <div className="uc-filters">
          <button className={filter === 'all' ? 'uc-filter active' : 'uc-filter'} onClick={() => setFilter('all')}>All</button>
          <button className={filter === 'lost' ? 'uc-filter active-lost' : 'uc-filter'} onClick={() => setFilter('lost')}>🔴 Lost</button>
          <button className={filter === 'found' ? 'uc-filter active-found' : 'uc-filter'} onClick={() => setFilter('found')}>🟢 Found</button>
          <button className={filter === 'claimed' ? 'uc-filter active' : 'uc-filter'} onClick={() => setFilter('claimed')}>✅ Claimed</button>
        </div>

        <div className="uc-my-list">
          {filtered.length === 0 && (
            <div className="uc-empty">
              <p>No reports yet 😔</p>
              <button className="uc-btn-lost" onClick={() => onNavigate('report-lost')}>+ Report Lost Item</button>
              <button className="uc-btn-found" onClick={() => onNavigate('report-found')}>+ Report Found Item</button>
            </div>
          )}

          {filtered.map((item) => (
            <div key={item.id} className="uc-my-item">
              <div className="uc-my-top">
                <span className={(item.type || '').toLowerCase() === 'lost' ? 'uc-badge-lost' : 'uc-badge-found'}>
                  {(item.type || '').toLowerCase() === 'lost' ? '🔴 LOST' : '🟢 FOUND'}
                </span>
                <span className={(item.status || '').toLowerCase() === 'claimed' ? 'uc-status-claimed' : 'uc-status-active'}>
                  {item.status || 'open'}
                </span>
              </div>
              <h3>{item.title}</h3>
              <p>📍 {item.location} • {item.date ? new Date(item.date).toLocaleDateString() : ''} • {item.category}</p>
              <p className="uc-my-desc">{item.description}</p>
              <div className="uc-my-actions">
                <button className="uc-btn-delete" onClick={() => deleteReport(item.id)}>🗑 Delete</button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
export default MyReports
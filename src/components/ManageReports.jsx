import { useState, useEffect } from 'react'
import { API } from '../api/api'

function ManageReports({ onBack, onNavigate }) {
  const [reports, setReports] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [filter, setFilter] = useState('all')

  const token = localStorage.getItem('token')

  const load = async () => {
    try {
      setLoading(true)
      const res = await fetch(`${API}/api/admin/reports`, {
        headers: { Authorization: `Bearer ${token}` }
      })
      const data = await res.json()
      if (Array.isArray(data)) {
        setReports(data.map(r => ({
          ...r,
          type: (r.type || r.status || '').toLowerCase(),
          date: r.date || r.date_reported || r.created_at || '',
        })))
      } else {
        setError(data.error || data.message || 'Failed to load reports')
      }
    } catch {
      setError('Cannot connect to backend. Is node server.js running?')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [])

  const updateStatus = async (id, status) => {
    try {
      const res = await fetch(`${API}/api/admin/reports/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ status }),
      })
      if (!res.ok) throw new Error('Failed')
      load()
    } catch {
      alert('Failed to update report')
    }
  }

  const deleteReport = async (id) => {
    if (!window.confirm('Delete this report?')) return
    try {
      await fetch(`${API}/api/items/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      })
      load()
    } catch {
      alert('Failed to delete')
    }
  }

  const filtered = reports.filter(r => {
    if (filter === 'all') return true
    return (r.type || '').toLowerCase() === filter
  })

  const lostCount = reports.filter(r => (r.type || '').toLowerCase() === 'lost').length
  const foundCount = reports.filter(r => (r.type || '').toLowerCase() === 'found').length

  if (loading) return <p>Loading...</p>
  if (error) return <p style={{ color: 'red' }}>{error}</p>

  return (
    <div className="uc-my-wrap">
      <div className="uc-my-card">
        {onBack && <button className="uc-back" onClick={onBack}>← Back</button>}
        <h2>Manage Reports</h2>
        <p>Total reports: {reports.length} • 🔴 Lost: {lostCount} • 🟢 Found: {foundCount}</p>

        <div className="uc-filters">
          <button className={filter === 'all' ? 'uc-filter active' : 'uc-filter'} onClick={() => setFilter('all')}>All ({reports.length})</button>
          <button className={filter === 'lost' ? 'uc-filter active-lost' : 'uc-filter'} onClick={() => setFilter('lost')}>🔴 Lost ({lostCount})</button>
          <button className={filter === 'found' ? 'uc-filter active-found' : 'uc-filter'} onClick={() => setFilter('found')}>🟢 Found ({foundCount})</button>
        </div>

        {filtered.length === 0 && <p>No reports found.</p>}

        <div className="uc-my-list">
          {filtered.map(item => (
            <div key={item.id} className="uc-my-item">
              <div className="uc-my-top">
                <span className={(item.type || '').toLowerCase() === 'lost' ? 'uc-badge-lost' : 'uc-badge-found'}>
                  {(item.type || '').toLowerCase() === 'lost' ? '🔴 LOST' : '🟢 FOUND'}
                </span>
                <span>{item.status || 'open'}</span>
              </div>
              <h3>{item.title}</h3>
              <p>📍 {item.location} • 📅 {item.date ? new Date(item.date).toLocaleDateString() : ''} • 🏷️ {item.category}</p>
              <p className="uc-my-desc">{item.description}</p>
              <div className="uc-my-actions" style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                <button className="uc-btn-claim" onClick={() => onNavigate && onNavigate('manage-claims')}>View Claims →</button>
                <button className="uc-btn-delete" onClick={() => deleteReport(item.id)}>🗑 Delete</button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export default ManageReports
import { useState, useEffect } from 'react'
import { API } from '../api/api'

function MyClaims({ onBack, onNavigate }) {
  const [claims, setClaims] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const token = localStorage.getItem('token')
  const user = JSON.parse(localStorage.getItem('user') || 'null')

  useEffect(() => {
    const load = async () => {
      try {
        // Backend: GET /api/claims/my returns ONLY this user's claims
        const res = await fetch(`${API}/api/claims/my`, {
          headers: { Authorization: `Bearer ${token}` }
        })
        const data = await res.json()
        if (Array.isArray(data)) {
          setClaims(data)
        } else {
          setError(data.message || data.error || 'Failed to load claims')
        }
      } catch {
        setError('Cannot connect to backend. Is node server.js running?')
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  if (loading) return <p>Loading...</p>

  return (
    <div className="uc-my-wrap">
      <div className="uc-my-card">
        {onBack && <button className="uc-back" onClick={onBack}>← Back</button>}
        <h2>My Claims 🎫</h2>
        <p>Claims you submitted. Admin will review them.</p>
        {error && <p style={{ color: 'red' }}>{error}</p>}
        {!token && <p style={{ color: 'red' }}>⚠️ Please login again — token missing. Logout → Login.</p>}

        {claims.length === 0 && !error && (
          <div className="uc-empty">
            <p>No claims yet 😔</p>
            <p>Go to Search Items, find a Found item, and click Claim This Item.</p>
            <button className="uc-btn-claim" onClick={() => onNavigate && onNavigate('search')}>Browse Found Items →</button>
          </div>
        )}

        <div className="uc-my-list">
          {claims.map((c) => (
            <div key={c.id} className="uc-my-item">
              <div className="uc-my-top">
                <span>{c.status || 'pending'}</span>
              </div>
              <h3>{c.itemTitle || c.item_title || `Item #${c.itemId || c.item_id}`}</h3>
              <p>Your proof: {c.evidence || c.message || ''}</p>
              {c.adminReason && <p>Admin note: {c.adminReason}</p>}
              <p style={{ fontSize: '13px', color: '#64748b' }}>
                {c.status === 'pending' && '⏳ Waiting for admin review'}
                {c.status === 'approved' && '✅ Approved — contact admin to collect your item'}
                {c.status === 'rejected' && '❌ Rejected'}
                {c.status === 'returned' && '📦 Returned to you'}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export default MyClaims
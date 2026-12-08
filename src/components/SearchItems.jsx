import { useState, useEffect } from 'react'
import { API } from '../api/api'

function SearchItems({ onBack, onNavigate, initialSearch }) {
  const [items, setItems] = useState([])
  const [search, setSearch] = useState(initialSearch || '')
  const [filter, setFilter] = useState('all')
  const [loading, setLoading] = useState(true)
  const [claimItem, setClaimItem] = useState(null)
  const [proof, setProof] = useState('')

  const user = JSON.parse(localStorage.getItem('user') || 'null')
  const token = localStorage.getItem('token')

  useEffect(() => {
    if (initialSearch !== undefined) setSearch(initialSearch)
  }, [initialSearch])

  useEffect(() => {
    fetch(`${API}/api/items`)
      .then(r => r.json())
      .then(data => {
        const normalized = (Array.isArray(data) ? data : []).map(item => ({
          ...item,
          type: (item.type || item.status || '').toLowerCase(),
          ownerId: item.ownerId ?? item.user_id ?? item.userId,
          ownerName: item.ownerName || item.owner_name || 'Unknown',
          date: item.date || item.date_reported || item.created_at || '',
        }))
        setItems(normalized)
      })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  const submitClaim = async () => {
    if (!token || !user) { alert('Please login first'); onNavigate('login'); return }
    if (!proof.trim()) { alert('Enter your proof'); return }
    try {
      const res = await fetch(`${API}/api/claims`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ itemId: claimItem.id, evidence: proof })
      })
      const data = await res.json()
      if (!res.ok) { alert(data.message || data.error || 'Claim failed'); return }
      alert('Claim sent! Admin will review it.')
      setClaimItem(null); setProof('')
      onNavigate('my-claims')
    } catch (e) { alert('Server error - is backend running?') }
  }

  const filtered = items.filter((item) => {
    const type = (item.type || '').toLowerCase()
    if (filter !== 'all' && type !== filter) return false
    if (!search.trim()) return true
    const text = `${item.title || ''} ${item.category || ''} ${item.location || ''} ${item.description || ''}`.toLowerCase()
    return text.includes(search.toLowerCase())
  })

  const lostCount = items.filter(i => (i.type || '').toLowerCase() === 'lost').length
  const foundCount = items.filter(i => (i.type || '').toLowerCase() === 'found').length

  return (
    <div className="uc-my-wrap">
      <div className="uc-my-card">
        <button className="uc-back" onClick={onBack}>← Back</button>
        <h2>Search & Browse Items 🔍</h2>
        <p>Browse all items, or search for yours. {items.length} items found.</p>
        <input placeholder="Search e.g. ID, Wallet, Phone..." value={search} onChange={(e) => setSearch(e.target.value)}
          style={{ width: '100%', padding: '12px', borderRadius: '10px', border: '1px solid #e2e8f0', margin: '12px 0', boxSizing: 'border-box', fontSize: '15px' }} />
        <div className="uc-filters">
          <button className={filter === 'all' ? 'uc-filter active' : 'uc-filter'} onClick={() => setFilter('all')}>All ({items.length})</button>
          <button className={filter === 'lost' ? 'uc-filter active-lost' : 'uc-filter'} onClick={() => setFilter('lost')}>🔴 Lost ({lostCount})</button>
          <button className={filter === 'found' ? 'uc-filter active-found' : 'uc-filter'} onClick={() => setFilter('found')}>🟢 Found ({foundCount})</button>
        </div>

        {loading && <p style={{ textAlign: 'center' }}>Loading items...</p>}
        {!loading && filtered.length === 0 && <div style={{ textAlign: 'center' }}><p>No items found 😔</p><button onClick={() => setSearch('')}>Clear Search</button></div>}

        <div className="uc-my-list">
          {filtered.map((item) => {
            const isOwner = user && String(user.id) === String(item.ownerId)
            const isFound = (item.type || '').toLowerCase() === 'found'
            const canClaim = isFound && !isOwner
            return (
              <div key={item.id} className="uc-my-item">
                <div className="uc-my-top">
                  <span className={isFound ? 'uc-badge-found' : 'uc-badge-lost'}>{isFound ? '🟢 FOUND' : '🔴 LOST'}</span>
                  <span>{item.status || item.type || 'open'}</span>
                </div>
                <h3>{item.title}</h3>
                <p>📍 {item.location} • 📅 {item.date ? new Date(item.date).toLocaleDateString() : ''} • 🏷️ {item.category}</p>
                <p className="uc-my-desc">{item.description}</p>
                <div className="uc-my-actions">
                  {canClaim && <button className="uc-btn-claim" onClick={() => setClaimItem(item)}>🎫 Claim This Item</button>}
                  {isFound && isOwner && <p style={{ color: '#888' }}>You reported this</p>}
                  {!isFound && <p style={{ fontSize: 13, color: '#64748b' }}>Lost report — if you found it, Report Found</p>}
                </div>
              </div>
            )
          })}
        </div>
        <div style={{ display: 'flex', gap: '10px', marginTop: '16px' }}>
          <button className="uc-btn-lost" style={{ flex: 1 }} onClick={() => onNavigate('report-lost')}>+ Report Lost Item</button>
          <button className="uc-btn-found" style={{ flex: 1 }} onClick={() => onNavigate('report-found')}>+ Report Found Item</button>
        </div>
      </div>

      {claimItem && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,.5)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 50, padding: '12px' }}>
          <div style={{ background: 'white', padding: '20px', borderRadius: '16px', width: '100%', maxWidth: '420px' }}>
            <h3>Claim: {claimItem.title}</h3>
            <p>Owner: {claimItem.ownerName || 'Unknown'}</p>
            <textarea placeholder="Proof: e.g. My keys have a red tag, my ID ends in 123, I lost them in Library on Monday"
              value={proof} onChange={(e) => setProof(e.target.value)}
              style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #e2e8f0', minHeight: '90px', boxSizing: 'border-box' }} />
            <p style={{ fontSize: '12px', color: '#64748b' }}>⚠️ Proof is PRIVATE. Only admin sees it.</p>
            <div style={{ display: 'flex', gap: '8px', marginTop: '10px' }}>
              <button className="uc-btn-claim" style={{ flex: 1 }} onClick={submitClaim}>Submit Claim</button>
              <button className="uc-btn-delete" style={{ flex: 1 }} onClick={() => { setClaimItem(null); setProof('') }}>Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
export default SearchItems
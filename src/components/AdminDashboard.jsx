import { useState, useEffect } from 'react'
import { API } from '../api/api'

function AdminDashboard({ onBack, onNavigate }) {
  const [claims, setClaims] = useState([])
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      fetch(`${API}/api/admin/claims`).then(r => r.json()).catch(() => []),
      fetch(`${API}/api/admin/reports`).then(r => r.json()).catch(() => []),
    ]).then(([claimsData, reportsData]) => {
      setClaims(Array.isArray(claimsData) ? claimsData : [])
      setItems(Array.isArray(reportsData) ? reportsData : [])
      setLoading(false)
    })
  }, [])

  const pending = claims.filter(c => c.status === 'pending').length
  const approved = claims.filter(c => c.status === 'approved').length
  const lostCount = items.filter(i => (i.status || '').toLowerCase() === 'lost').length
  const foundCount = items.filter(i => (i.status || '').toLowerCase() === 'found').length

  const claimerName = (c) => c.claimerName || c.claimer_name || c.claimantName || c.name || c.email || 'Someone'
  const itemTitle = (c) => c.itemTitle || c.item_title || c.title || `Item #${c.report_id || c.item_id || c.id}`

  return (
    <div className="uc-my-wrap"><div className="uc-my-card">
      <button className="uc-back" onClick={onBack}>← Back</button>
      <h2>Admin Dashboard</h2>

      {loading && <p>Loading...</p>}

      <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
        <div style={{ background: '#fef3c7', padding: '16px', borderRadius: '12px', flex: 1 }}><h3>{pending}</h3><p>Pending Claims</p></div>
        <div style={{ background: '#dcfce7', padding: '16px', borderRadius: '12px', flex: 1 }}><h3>{approved}</h3><p>Approved Claims</p></div>
        <div style={{ background: '#e0e7ff', padding: '16px', borderRadius: '12px', flex: 1 }}><h3>{items.length}</h3><p>Total Reports</p></div>
        <div style={{ background: '#fee2e2', padding: '16px', borderRadius: '12px', flex: 1 }}><h3>{lostCount}</h3><p>Lost Items</p></div>
        <div style={{ background: '#d1fae5', padding: '16px', borderRadius: '12px', flex: 1 }}><h3>{foundCount}</h3><p>Found Items</p></div>
      </div>

      <h3 style={{ marginTop: '20px' }}>Claims</h3>
      <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
        <button className="uc-btn-claim" onClick={() => onNavigate('manage-claims')}>Manage Claims →</button>
        <button className="uc-btn-claim" onClick={() => onNavigate('manage-claims')}>View Pending Claims ({pending}) →</button>
      </div>

      <h3 style={{ marginTop: '20px' }}>Lost &amp; Found</h3>
      <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
        <button className="uc-btn-claim" onClick={() => onNavigate('manage-reports')}>Manage Reports →</button>
        <button className="uc-btn-claim" onClick={() => onNavigate('manage-reports')}>Lost Items ({lostCount}) →</button>
        <button className="uc-btn-claim" onClick={() => onNavigate('manage-reports')}>Found Items ({foundCount}) →</button>
        <button className="uc-btn-claim" onClick={() => onNavigate('search')}>Browse All Items →</button>
      </div>

      <h3 style={{ marginTop: '20px' }}>Report</h3>
      <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
        <button className="uc-btn-claim" onClick={() => onNavigate('report-lost')}>+ Report Lost Item</button>
        <button className="uc-btn-claim" onClick={() => onNavigate('report-found')}>+ Report Found Item</button>
      </div>

      <h3 style={{ marginTop: '20px' }}>Recent Claims</h3>
      {claims.slice(0, 5).map(c => (
        <div key={c.id} className="uc-my-item" onClick={() => onNavigate('manage-claims')} style={{ cursor: 'pointer' }}>
          <b>{claimerName(c)}</b> claims <b>{itemTitle(c)}</b> — {c.status}
        </div>
      ))}
      {claims.length === 0 && !loading && <p>No claims yet.</p>}

      <h3 style={{ marginTop: '20px' }}>Recent Reports</h3>
      {items.slice(0, 5).map(item => (
        <div key={item.id} className="uc-my-item" onClick={() => onNavigate('manage-reports')} style={{ cursor: 'pointer' }}>
          <b>{item.title}</b> — {item.status} • {item.location} • {item.category}
        </div>
      ))}
      {items.length === 0 && !loading && <p>No reports yet.</p>}
    </div></div>
  )
}

export default AdminDashboard
import { useState, useEffect } from 'react'
import { API } from '../api/api'

function ManageClaims({ onBack }) {
  const [reports, setReports] = useState([])
  const [claims, setClaims] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const getHeaders = () => ({
    Authorization: `Bearer ${localStorage.getItem('token')}`,
    'Content-Type': 'application/json',
  })

  const loadData = async () => {
    try {
      setLoading(true)
      const [resReports, resClaims] = await Promise.all([
        fetch(`${API}/api/admin/reports`, { headers: getHeaders() }),
        fetch(`${API}/api/admin/claims`, { headers: getHeaders() }),
      ])

      const reportsData = await resReports.json()
      const claimsData = await resClaims.json()

      setReports(Array.isArray(reportsData) ? reportsData : [])
      setClaims(Array.isArray(claimsData) ? claimsData : [])

      if (!Array.isArray(claimsData)) setError(claimsData.error || 'Failed to load claims')
    } catch (err) {
      setError('Cannot connect to backend. Is node server.js running?')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { loadData() }, [])

  const handleClaim = async (id, action) => {
    const res = await fetch(
      `${API}/api/admin/claims/${id}/${action}`,
      { method: 'PUT', headers: getHeaders() }
    )
    if (!res.ok) {
      const data = await res.json().catch(() => ({}))
      alert(data.error || data.message || 'Failed')
      return
    }
    loadData()
  }

  if (loading) return <p>Loading...</p>
  if (error) return <p style={{ color: 'red' }}>{error}</p>

  return (
    <div>
      {onBack && <button className="uc-back" onClick={onBack}>← Back</button>}
      <h2>Manage Claims</h2>
      {claims.length === 0 ? (
        <p>No claims found.</p>
      ) : (
        <table>
          <thead>
            <tr><th>Item</th><th>Claimant</th><th>Proof</th><th>Status</th><th>Action</th></tr>
          </thead>
          <tbody>
            {claims.map((c) => (
              <tr key={c.id}>
                <td>{c.itemTitle || c.item_title || c.title || `Item #${c.itemId || c.item_id || c.report_id}`}</td>
                <td>{c.claimerName || c.claimant_name || c.claimerEmail || c.claimant_email || `User #${c.user_id}`}</td>
                <td>{c.evidence || c.message || ''}</td>
                <td>{c.status}</td>
                <td>
                  {c.status === 'pending' && (
                    <>
                      <button onClick={() => handleClaim(c.id, 'approve')}>✅ Approve</button>
                      <button onClick={() => handleClaim(c.id, 'reject')}>❌ Reject</button>
                    </>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      <h2>Manage Reports</h2>
      <p>Total reports: {reports.length}</p>
    </div>
  )
}

export default ManageClaims
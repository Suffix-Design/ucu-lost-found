import { useState } from 'react'
import { API } from '../api/api'

function ReportLost({ onBack, onNavigate }) {
  const [form, setForm] = useState({
    title: '',
    category: 'ID / Card',
    location: '',
    date: '',
    desc: '',
    privateDetails: '',
    contact: '',
  })
  const [submitted, setSubmitted] = useState(false)
  const [error, setError] = useState('')

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    try {
      const token = localStorage.getItem('token')
      const user = JSON.parse(localStorage.getItem('user') || 'null')

      if (!token || !user) {
        setError('Please login first to report a lost item.')
        return
      }

      const res = await fetch(`${API}/api/items`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          title: form.title,
          category: form.category,
          location: form.location,
          date_reported: form.date,
          description: form.desc,
          privateDetails: form.privateDetails,
          contact: form.contact,
          status: 'lost',
          user_id: user.id,
        })
      })

      if (!res.ok) {
        const data = await res.json().catch(() => ({}))
        throw new Error(data.message || data.error || 'Failed - status ' + res.status)
      }

      setSubmitted(true)
    } catch (err) {
      console.log(err)
      setError('Failed to submit: ' + err.message)
    }
  }

  if (submitted) {
    return (
      <div className="uc-report-wrap">
        <div className="uc-report-card uc-success">
          <div className="uc-success-emoji">✅</div>
          <h2>Report Submitted!</h2>
          <p>Your lost item <b>{form.title}</b> has been reported.</p>
          <p className="uc-success-sub">Someone who finds it will contact you on <b>{form.contact}</b></p>
          <div className="uc-report-btns">
            <button className="uc-btn-primary" onClick={() => onNavigate('dashboard')}>Go to Dashboard</button>
            <button className="uc-btn-ghost" onClick={() => { setSubmitted(false); setForm({ title: '', category: 'ID / Card', location: '', date: '', desc: '', privateDetails: '', contact: '' }) }}>Report Another Item</button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="uc-report-wrap">
      <div className="uc-report-card">
        <button className="uc-back" onClick={onBack}>← Back</button>
        <h2>Report Lost Item</h2>
        <p className="uc-report-sub">Fill in details to help someone identify your item.</p>

        <form onSubmit={handleSubmit} className="uc-report-form">
          <label>Item Title *</label>
          <input name="title" placeholder="e.g. Black Wallet, Student ID" value={form.title} onChange={handleChange} required />

          <label>Category *</label>
          <select name="category" value={form.category} onChange={handleChange}>
            <option>ID / Card</option>
            <option>Phone / Electronics</option>
            <option>Wallet / Money</option>
            <option>Keys</option>
            <option>Books / Notes</option>
            <option>Clothing / Bag</option>
            <option>Other</option>
          </select>

          <label>Location Lost *</label>
          <input name="location" placeholder="e.g. Main Library, Lecture Hall 2" value={form.location} onChange={handleChange} required />

          <label>Date Lost *</label>
          <input name="date" type="date" value={form.date} onChange={handleChange} required />

          <label>Description *</label>
          <textarea name="desc" placeholder="Color, size, brand, distinguishing features..." value={form.desc} onChange={handleChange} required rows="3" />

          <label>Private Details (for proof of ownership)</label>
          <textarea name="privateDetails" placeholder="Something only the real owner would know..." value={form.privateDetails} onChange={handleChange} rows="2" />
          <p style={{ fontSize: '12px', color: '#666' }}>Do NOT put this in Description above. Only the real finder / Admin should know this to prove ownership.</p>

          <label>Your Contact (Phone / WhatsApp) *</label>
          <input name="contact" placeholder="e.g. 0770 123 456" value={form.contact} onChange={handleChange} required />

          {error && <p style={{ color: 'red' }}>{error}</p>}

          <button type="submit" className="uc-btn-primary uc-full">Submit Lost Report →</button>
        </form>
      </div>
    </div>
  )
}

export default ReportLost
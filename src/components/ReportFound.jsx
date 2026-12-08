import { useState } from 'react'
import { API } from '../api/api'
import './ReportFound.css'

function ReportFound({ onBack, onNavigate }) {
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
  const [loading, setLoading] = useState(false)

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    const token = localStorage.getItem('token')
    const user = JSON.parse(localStorage.getItem('user') || 'null')
    if (!token || !user) { alert('Please login first'); setLoading(false); return }

    const res = await fetch(`${API}/api/items`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({
        title: form.title,
        category: form.category,
        location: form.location,
        date_reported: form.date,
        description: form.desc,
        privateDetails: form.privateDetails, // 🔒 ONLY ADMIN + OWNER SEES THIS
        contact: form.contact,
        status: 'found',
        user_id: user.id,
      })
    })
    const d = await res.json().catch(() => ({}))
    setLoading(false)
    if (res.ok) setSubmitted(true)
    else alert(d.message || d.error || 'Failed to submit')
  }

  if (submitted) {
    return (
      <div className="uc-found-wrap">
        <div className="uc-found-card uc-success">
          <div className="uc-success-emoji">🎉</div>
          <h2>Thank You, Good Samaritan!</h2>
          <p>You reported a found item: <b>{form.title}</b></p>
          <p className="uc-success-sub">The owner can now claim it. Your private details are hidden from public.</p>
          <div className="uc-found-btns">
            <button className="uc-btn-primary" onClick={() => onNavigate('dashboard')}>Go to Dashboard</button>
            <button className="uc-btn-ghost" onClick={() => { setSubmitted(false); setForm({ title: '', category: 'ID / Card', location: '', date: '', desc: '', privateDetails: '', contact: '' }) }}>Report Another Found Item</button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="uc-found-wrap">
      <div className="uc-found-card">
        <button className="uc-back" onClick={onBack}>← Back</button>
        <h2>Report Found Item 🟢</h2>
        <p>You found something? Report it — the owner is looking for it.</p>

        <form onSubmit={handleSubmit}>
          <div className="uc-field">
            <label>What did you find? *</label>
            <input name="title" placeholder="e.g. Student ID, Black Wallet, Samsung Phone" value={form.title} onChange={handleChange} required />
          </div>

          <div className="uc-row">
            <div className="uc-field">
              <label>Category</label>
              <select name="category" value={form.category} onChange={handleChange}>
                <option>ID / Card</option>
                <option>Phone / Laptop</option>
                <option>Wallet / Money</option>
                <option>Books / Notes</option>
                <option>Keys</option>
                <option>Clothes / Bag</option>
                <option>Other</option>
              </select>
            </div>
            <div className="uc-field">
              <label>Date Found *</label>
              <input type="date" name="date" value={form.date} onChange={handleChange} required />
            </div>
          </div>

          <div className="uc-field">
            <label>Where did you find it? *</label>
            <input name="location" placeholder="e.g. Main Library, Canteen, Chapel" value={form.location} onChange={handleChange} required />
          </div>

          <div className="uc-field">
            <label>Description (Public - everyone sees this)</label>
            <textarea name="desc" placeholder="Color, brand, condition..." rows="3" value={form.desc} onChange={handleChange} />
          </div>

          <div className="uc-field" style={{ background: '#fff7ed', border: '1px solid #fdba74', padding: '12px', borderRadius: '8px' }}>
            <label>🔒 Private Details (Hidden - Only Admin sees this)</label>
            <textarea name="privateDetails" placeholder="Secret mark, scratch, what's inside, 3rd key is for Room 12, serial number... This is how Admin will verify the real owner!" rows="3" value={form.privateDetails} onChange={handleChange} />
            <small style={{ color: '#9a3412' }}>⚠️ Do NOT put this in Description above. Claimant must guess this to prove ownership.</small>
          </div>

          <div className="uc-field">
            <label>Your Contact (Phone / WhatsApp) *</label>
            <input name="contact" placeholder="e.g. 0770 123 456" value={form.contact} onChange={handleChange} required />
          </div>

          <button type="submit" className="uc-btn-primary uc-full" disabled={loading}>{loading ? 'Submitting...' : 'Submit Found Report →'}</button>
        </form>
      </div>
    </div>
  )
}

export default ReportFound
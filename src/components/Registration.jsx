import { useState } from 'react'

export default function Registration({ onBack, onGoLogin }) {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [msg, setMsg] = useState('')

  const doRegister = async () => {
    setMsg('Creating account...')
    try {
      const res = await fetch('https://ucu-lost-found-backend-n8jj.onrender.com/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: name.trim(), email: email.trim().toLowerCase(), password })
      })
      const data = await res.json()
      if (!data.user) {
        setMsg(data.message || 'Registration failed')
        return
      }
      setMsg('Account created! Going to login...')
      setTimeout(() => { if (onGoLogin) onGoLogin() }, 800)
    } catch (e) {
      setMsg('Cannot connect to backend. Is backend running on 5000?')
    }
  }

  return (
    <div style={{ maxWidth: 400, margin: '40px auto', textAlign: 'center' }}>
      <h2>Create Account</h2>
      <p>{msg}</p>
      <input value={name} onChange={e => setName(e.target.value)} placeholder="Full Name" style={{ width: '100%', padding: 10, marginBottom: 10 }} />
      <input value={email} onChange={e => setEmail(e.target.value)} placeholder="Email" style={{ width: '100%', padding: 10, marginBottom: 10 }} />
      <input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="Password" style={{ width: '100%', padding: 10, marginBottom: 10 }} />
      <button type="button" onClick={doRegister} style={{ width: '100%', padding: 12 }}>Create Account</button>
      <p>Already have account? <button type="button" onClick={onGoLogin}>Login</button></p>
      <button type="button" onClick={onBack}>Back</button>
    </div>
  )
}
import { useState } from 'react'

const API = (import.meta.env.VITE_API_URL || 'https://ucu-lost-found-backend-n8jj.onrender.com').replace(/\/+$/, '').replace(/\/api$/, '')

export default function Login({ onBack, onGoRegister, onLoginSuccess }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [msg, setMsg] = useState('')

  const doLogin = async () => {
    setMsg('Trying to login...')
    try {
      const res = await fetch(`${API}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim().toLowerCase(), password })
      })
      const data = await res.json()
      if (!data.user) {
        setMsg(data.message || 'User not found. Please create account first.')
        return
      }
      localStorage.setItem('token', data.token || data.user.token || '')
      localStorage.setItem('user', JSON.stringify(data.user))
      setMsg('Login successful!')
      if (onLoginSuccess) onLoginSuccess(data.user)
    } catch (e) {
      setMsg('Cannot connect to backend. Please try again in a few seconds.')
    }
  }

  return (
    <div style={{ maxWidth: 400, margin: '40px auto', textAlign: 'center' }}>
      <h2>Login</h2>
      <p>{msg}</p>
      <input value={email} onChange={e => setEmail(e.target.value)} placeholder="Email" style={{ width: '100%', padding: 10, marginBottom: 10 }} />
      <input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="Password" style={{ width: '100%', padding: 10, marginBottom: 10 }} />
      <button type="button" onClick={doLogin} style={{ width: '100%', padding: 12 }}>Login</button>
      <p>No account? <button type="button" onClick={onGoRegister}>Create one</button></p>
      <button type="button" onClick={onBack}>Back</button>
    </div>
  )
}
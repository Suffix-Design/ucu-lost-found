import { useState } from 'react'

const API = 'https://ucu-lost-found-backend-n8jj.onrender.com'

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
      const text = await res.text()
      let data = {}
      try { data = JSON.parse(text) } catch { data = { raw: text } }

      if (!res.ok) {
        setMsg(`Error ${res.status}: ${data.message || data.error || text.slice(0,200)}`)
        return
      }
      const user = data.user || data
      if (!user || !user.email) {
        setMsg(`Login returned but no user. Response: ${text.slice(0,200)}`)
        return
      }
      localStorage.setItem('token', data.token || user.token || '')
      localStorage.setItem('user', JSON.stringify(user))
      setMsg('Login successful!')
      if (onLoginSuccess) onLoginSuccess(user)
    } catch (e) {
      setMsg(`Real fetch error: ${e.message}`)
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

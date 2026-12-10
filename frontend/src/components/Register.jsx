import { useState } from 'react'

const API = 'https://ucu-lost-found-backend-n8jj.onrender.com'

export default function Register() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [msg, setMsg] = useState('')

  const doRegister = async () => {
    setMsg('Creating account...')
    const cleanEmail = email.trim().toLowerCase()
    try {
      const res = await fetch(`${API}/api/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: name.trim(), email: cleanEmail, password })
      })
      const text = await res.text()
      let data = {}
      try { data = JSON.parse(text) } catch { data = { raw: text } }

      if (!res.ok) {
        setMsg(`Error ${res.status}: ${data.message || data.error || text.slice(0,200)}`)
        return
      }

      // Accept any success shape: {id}, {user}, {token}, {message: success}
      const ok = data.id || data.user || data.token || (data.message && data.message.toLowerCase().includes('success'))
      if (!ok) {
        setMsg(`Unexpected response: ${text.slice(0,200)}`)
        return
      }

      setMsg('Account created! Going to login...')
      setTimeout(() => { window.location.href = '/login' }, 800)
    } catch (e) {
      setMsg(`Real fetch error: ${e.message}`)
    }
  }

  return (
    <div>
      <h2>Create Account</h2>
      <p>{msg}</p>
      <input value={name} onChange={e => setName(e.target.value)} placeholder="Full Name" />
      <br /><br />
      <input value={email} onChange={e => setEmail(e.target.value)} placeholder="Email" />
      <br /><br />
      <input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="Password" />
      <br /><br />
      <button type="button" onClick={doRegister}>Create Account</button>
      <br /><br />
      <a href="/login">Already have account? Login</a>
    </div>
  )
}

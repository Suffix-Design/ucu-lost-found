import { useState } from 'react'

export default function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [msg, setMsg] = useState('')

  const doLogin = async () => {
    setMsg('Trying to login...')
    const cleanEmail = email.trim().toLowerCase()
    try {
      const res = await fetch('https://ucu-lost-found-backend-n8jj.onrender.com/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: cleanEmail, password })
      })
      const data = await res.json()
      if (!data.user) {
        setMsg(data.message || 'User not found. Please create account first.')
        return
      }
      localStorage.setItem('token', data.user.token || '')
      localStorage.setItem('user', JSON.stringify(data.user))
      setMsg('Login successful! Going to dashboard...')
      window.location.href = '/dashboard'
    } catch (e) {
      setMsg('Cannot connect to backend. Is backend running on 5000?')
    }
  }

  return (
    <div>
      <h2>Login</h2>
      <p>{msg}</p>
      <input value={email} onChange={e => setEmail(e.target.value)} placeholder="Email" />
      <br /><br />
      <input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="Password" />
      <br /><br />
      <button type="button" onClick={doLogin}>Login</button>
      <br /><br />
      <a href="/register">Create account</a>
    </div>
  )
}
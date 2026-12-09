import { useState } from 'react'

export default function Register() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [msg, setMsg] = useState('')

  const doRegister = async () => {
    setMsg('Creating account...')
    const cleanEmail = email.trim().toLowerCase()
    try {
      const res = await fetch('https://ucu-lost-found-backend-n8jj.onrender.com/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: name.trim(), email: cleanEmail, password })
      })
            const data = await res.json()
      if (!data.id && !data.message?.includes('success')) {
        setMsg(data.error || 'Registration failed')
        return
      }
      setMsg('Account created! Going to login...')
      window.location.href = '/login'
    } catch (e) {
      setMsg('Cannot connect to backend. Is backend running on 5000?')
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

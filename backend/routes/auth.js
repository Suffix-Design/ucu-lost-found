import express from 'express'
import bcrypt from 'bcryptjs'
import User from '../models/User.js'
const router = express.Router()

// REGISTER - hash password
router.post('/register', async (req, res) => {
  const { name, email, password } = req.body
  const exists = await User.findOne({ email })
  if (exists) return res.status(400).json({ message: 'Email already exists' })

  const hashed = await bcrypt.hash(password, 10) // <-- bcrypt here
  const user = await User.create({ name, email, password: hashed, role: 'student' })
  res.json({ user: { _id: user._id, name: user.name, email: user.email, role: user.role } })
})

// LOGIN - compare password with hash
router.post('/login', async (req, res) => {
  const { email, password } = req.body
  const user = await User.findOne({ email })
  if (!user) return res.status(400).json({ message: 'No account with this email' })

  const isMatch = await bcrypt.compare(password, user.password) // <-- compare here
  if (!isMatch) return res.status(400).json({ message: 'Wrong password!' })

  res.json({ user: { _id: user._id, name: user.name, email: user.email, role: user.role } })
})

export default router
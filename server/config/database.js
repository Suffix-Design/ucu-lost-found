const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const mysql = require('mysql2/promise');
const dotenv = require('dotenv');

dotenv.config({ path: './config/.env' });

const app = express();
app.use(cors());
app.use(express.json());

const JWT_SECRET = process.env.JWT_SECRET || 'ucu-lost-found-secret-2026';

// MySQL Pool - DIRECT, no other file needed
const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'ucu_lost_found',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

function getPool() { return pool; }

function auth(req, res, next) {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ message: 'No token' });
  try { req.user = jwt.verify(token, JWT_SECRET); next(); }
  catch { return res.status(401).json({ message: 'Invalid token' }); }
}

app.get('/', (req, res) => {
  res.send('UCU Lost & Found API is running...');
});

app.get('/api/health', async (req, res) => {
  try {
    const [users] = await pool.query('SELECT COUNT(*) as c FROM users');
    const [items] = await pool.query('SELECT COUNT(*) as c FROM items');
    res.json({ status: 'Backend running', users: users[0].c, items: items[0].c });
  } catch(e){ res.json({ status: 'Backend running' }); }
});

app.post('/api/auth/register', async (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password) return res.status(400).json({ message: 'All fields required' });
  try {
    const [existing] = await pool.query('SELECT id FROM users WHERE email = ?', [email]);
    if (existing.length > 0) return res.status(400).json({ message: 'Email already registered' });
    const hashed = await bcrypt.hash(password, 10);
    const id = Date.now().toString();
    await pool.query('INSERT INTO users (id, name, email, password) VALUES (?,?,?,?)', [id, name, email, hashed]);
    const token = jwt.sign({ id, name, email }, JWT_SECRET, { expiresIn: '7d' });
    res.json({ token, user: { id, name, email } });
  } catch(e){ console.error(e); res.status(500).json({ message: 'Server error: ' + e.message }); }
});

app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body;
  try {
    const [rows] = await pool.query('SELECT * FROM users WHERE email = ?', [email]);
    const user = rows[0];
    if (!user) return res.status(400).json({ message: 'User not found. Register first.' });
    const ok = await bcrypt.compare(password, user.password);
    if (!ok) return res.status(400).json({ message: 'Wrong password' });
    const token = jwt.sign({ id: user.id, name: user.name, email: user.email }, JWT_SECRET, { expiresIn: '7d' });
    res.json({ token, user: { id: user.id, name: user.name, email: user.email } });
  } catch(e){ console.error(e); res.status(500).json({ message: 'Server error' }); }
});

app.get('/api/items', async (req, res) => {
  const [rows] = await pool.query('SELECT * FROM items ORDER BY createdAt DESC');
  res.json(rows);
});

app.post('/api/items', auth, async (req, res) => {
  const { title, category, description, location, date, type, contact, image } = req.body;
  if (!title) return res.status(400).json({ message: 'Title required' });
  const item = {
    id: Date.now().toString(),
    title, category: category || 'Other', description: description || '',
    location: location || '', date: date || new Date().toISOString().split('T')[0],
    type: type || 'lost', contact: contact || req.user.email, image: image || '',
    status: 'active', ownerId: req.user.id, ownerName: req.user.name
  };
  await pool.query('INSERT INTO items (id,title,category,description,location,date,type,contact,image,status,ownerId,ownerName) VALUES (?,?,?,?,?,?,?,?,?,?,?,?)',
    [item.id, item.title, item.category, item.description, item.location, item.date, item.type, item.contact, item.image, item.status, item.ownerId, item.ownerName]);
  res.status(201).json(item);
});

app.delete('/api/items/:id', auth, async (req, res) => {
  await pool.query('DELETE FROM items WHERE id = ?', [req.params.id]);
  res.json({ message: 'Deleted' });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, async () => {
  try {
    const conn = await pool.getConnection();
    console.log('MySQL Connected: ucu_lost_found');
    conn.release();
  } catch(e){ console.log('MySQL check failed:', e.message); }
  console.log(`Server running on port ${PORT}`);
});
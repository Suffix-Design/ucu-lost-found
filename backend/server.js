const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const mysql = require('mysql2/promise');
require('dotenv').config();

const app = express();
app.use(cors({ origin: true, credentials: true }));
app.use(express.json());

const PORT = process.env.PORT || 5000;
const JWT_SECRET = process.env.JWT_SECRET || 'ucu-lost-found-secret-2026';

// --- MySQL (Aiven) ---
const pool = mysql.createPool({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT || 3306,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  ssl: { rejectUnauthorized: false },
  waitForConnections: true,
  connectionLimit: 10,
});

async function initDB() {
  try {
    await pool.query(`CREATE TABLE IF NOT EXISTS users (
      id VARCHAR(50) PRIMARY KEY,
      name VARCHAR(100) NOT NULL,
      email VARCHAR(150) NOT NULL UNIQUE,
      password VARCHAR(255) NOT NULL,
      role VARCHAR(20) DEFAULT 'student',
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);
    await pool.query(`CREATE TABLE IF NOT EXISTS items (
      id VARCHAR(50) PRIMARY KEY,
      title VARCHAR(255) NOT NULL,
      category VARCHAR(100) DEFAULT 'Other',
      description TEXT,
      location VARCHAR(255),
      date VARCHAR(50),
      type VARCHAR(20) DEFAULT 'lost',
      contact VARCHAR(255),
      image TEXT,
      privateDetails TEXT,
      status VARCHAR(20) DEFAULT 'open',
      ownerId VARCHAR(50),
      ownerName VARCHAR(100),
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);
    await pool.query(`CREATE TABLE IF NOT EXISTS claims (
      id VARCHAR(50) PRIMARY KEY,
      itemId VARCHAR(50),
      itemTitle VARCHAR(255),
      claimantId VARCHAR(50),
      claimantName VARCHAR(100),
      claimantEmail VARCHAR(150),
      evidence TEXT,
      status VARCHAR(20) DEFAULT 'pending',
      adminReason TEXT,
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);
    // FIX: Convert old INT id columns to VARCHAR(50) - old tables were INT and rejected Date.now() ids
    try { await pool.query(`ALTER TABLE users MODIFY id VARCHAR(50)`); } catch (e) {}
    try { await pool.query(`ALTER TABLE items MODIFY id VARCHAR(50)`); } catch (e) {}
    try { await pool.query(`ALTER TABLE claims MODIFY id VARCHAR(50)`); } catch (e) {}
    try { await pool.query(`ALTER TABLE items MODIFY ownerId VARCHAR(50)`); } catch (e) {}
    try { await pool.query(`ALTER TABLE claims MODIFY claimantId VARCHAR(50)`); } catch (e) {}
    try { await pool.query(`ALTER TABLE claims MODIFY itemId VARCHAR(50)`); } catch (e) {}
    console.log('Database tables ready');
  } catch (e) {
    console.error('DB init error:', e.message);
  }
}
initDB();

// --- Auth middleware ---
function auth(req, res, next) {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ message: 'No token' });
  try { req.user = jwt.verify(token, JWT_SECRET); next(); }
  catch { return res.status(401).json({ message: 'Invalid token' }); }
}
function adminOnly(req, res, next) {
  if (!req.user || req.user.role !== 'admin') return res.status(403).json({ message: 'Admin only' });
  next();
}
function publicItem(item) {
  const { privateDetails, contact, ...rest } = item;
  return rest;
}
function getRole(email) {
  const e = email.toLowerCase();
  return (e === 'admin@ucu.ac.ug' || e === 'newadmin@ucu.ac.ug') ? 'admin' : 'student';
}

app.get('/api/health', async (req, res) => {
  try {
    const [u] = await pool.query('SELECT COUNT(*) as c FROM users');
    const [i] = await pool.query('SELECT COUNT(*) as c FROM items');
    const [cl] = await pool.query('SELECT COUNT(*) as c FROM claims');
    res.json({ status: 'Backend running', users: u[0].c, items: i[0].c, claims: cl[0].c });
  } catch (e) { res.json({ status: 'Backend running', error: e.message }); }
});

// --- AUTH ---
app.post('/api/auth/register', async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password) return res.status(400).json({ message: 'All fields required' });
    const [existing] = await pool.query('SELECT id FROM users WHERE LOWER(email)=LOWER(?)', [email]);
    if (existing.length) return res.status(400).json({ message: 'Email already registered' });
    const hashed = await bcrypt.hash(password, 10);
    const role = getRole(email);
    const id = Date.now().toString();
    await pool.query('INSERT INTO users (id,name,email,password,role) VALUES (?,?,?,?,?)', [id, name, email, hashed, role]);
    const token = jwt.sign({ id, name, email, role }, JWT_SECRET, { expiresIn: '7d' });
    res.json({ token, user: { id, name, email, role } });
  } catch (e) { console.error(e); res.status(500).json({ message: 'Server error' }); }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const [rows] = await pool.query('SELECT * FROM users WHERE LOWER(email)=LOWER(?)', [email]);
    if (!rows.length) return res.status(400).json({ message: 'User not found. Register first.' });
    const user = rows[0];
    const ok = await bcrypt.compare(password, user.password);
    if (!ok) return res.status(400).json({ message: 'Wrong password' });
    if (!user.role) {
      user.role = getRole(user.email);
      await pool.query('UPDATE users SET role=? WHERE id=?', [user.role, user.id]);
    }
    const token = jwt.sign({ id: user.id, name: user.name, email: user.email, role: user.role }, JWT_SECRET, { expiresIn: '7d' });
    res.json({ token, user: { id: user.id, name: user.name, email: user.email, role: user.role } });
  } catch (e) { console.error(e); res.status(500).json({ message: 'Server error' }); }
});

// --- ITEMS ---
app.get('/api/items', async (req, res) => {
  const [rows] = await pool.query('SELECT * FROM items ORDER BY createdAt DESC');
  res.json(rows.map(publicItem));
});
app.get('/api/items/my', auth, async (req, res) => {
  const [rows] = await pool.query('SELECT * FROM items WHERE ownerId=? ORDER BY createdAt DESC', [req.user.id]);
  res.json(rows);
});
app.get('/api/items/:id', auth, async (req, res) => {
  const [rows] = await pool.query('SELECT * FROM items WHERE id=?', [req.params.id]);
  if (!rows.length) return res.status(404).json({ message: 'Item not found' });
  const item = rows[0];
  if (item.ownerId === req.user.id || req.user.role === 'admin') return res.json(item);
  return res.json(publicItem(item));
});
app.post('/api/items', auth, async (req, res) => {
  try {
    const { title, category, description, location, date, type, contact, image, privateDetails } = req.body;
    if (!title) return res.status(400).json({ message: 'Title required' });
    const item = {
      id: Date.now().toString(), title, category: category || 'Other',
      description: description || '', location: location || '',
      date: date || new Date().toISOString().split('T')[0],
      type: type || 'lost', contact: contact || req.user.email, image: image || '',
      privateDetails: privateDetails || '', status: 'open',
      ownerId: req.user.id, ownerName: req.user.name
    };
    await pool.query('INSERT INTO items (id,title,category,description,location,date,type,contact,image,privateDetails,status,ownerId,ownerName) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)',
      [item.id, item.title, item.category, item.description, item.location, item.date, item.type, item.contact, item.image, item.privateDetails, item.status, item.ownerId, item.ownerName]);
    res.status(201).json(item);
  } catch (e) { console.error(e); res.status(500).json({ message: 'Server error' }); }
});
app.put('/api/items/:id', auth, async (req, res) => {
  const [rows] = await pool.query('SELECT * FROM items WHERE id=?', [req.params.id]);
  if (!rows.length) return res.status(404).json({ message: 'Item not found' });
  const item = rows[0];
  if (item.ownerId !== req.user.id && req.user.role !== 'admin') return res.status(403).json({ message: 'You can only edit your own report' });
  const { title, category, description, location, date, type, privateDetails } = req.body;
  await pool.query('UPDATE items SET title=COALESCE(?,title), category=COALESCE(?,category), description=COALESCE(?,description), location=COALESCE(?,location), date=COALESCE(?,date), type=COALESCE(?,type), privateDetails=COALESCE(?,privateDetails) WHERE id=?',
    [title || null, category || null, description ?? null, location ?? null, date || null, type || null, privateDetails ?? null, req.params.id]);
  const [updated] = await pool.query('SELECT * FROM items WHERE id=?', [req.params.id]);
  res.json(updated[0]);
});
app.delete('/api/items/:id', auth, async (req, res) => {
  const [rows] = await pool.query('SELECT * FROM items WHERE id=?', [req.params.id]);
  if (!rows.length) return res.status(404).json({ message: 'Item not found' });
  if (rows[0].ownerId !== req.user.id && req.user.role !== 'admin') return res.status(403).json({ message: 'You can only delete your own report' });
  await pool.query('DELETE FROM items WHERE id=?', [req.params.id]);
  res.json({ message: 'Deleted' });
});

// --- CLAIMS ---
app.post('/api/claims', auth, async (req, res) => {
  try {
    const { itemId, evidence } = req.body;
    if (!itemId || !evidence) return res.status(400).json({ message: 'Item and evidence required' });
    const [items] = await pool.query('SELECT * FROM items WHERE id=?', [itemId]);
    if (!items.length) return res.status(404).json({ message: 'Item not found' });
    const item = items[0];
    if (item.type !== 'found') return res.status(400).json({ message: 'You can only claim found items' });
    if (item.ownerId === req.user.id) return res.status(400).json({ message: 'You cannot claim an item you reported as found' });
    if (item.status === 'returned') return res.status(400).json({ message: 'This item has already been returned. No more claims.' });
    const [approved] = await pool.query('SELECT id FROM claims WHERE itemId=? AND status=?', [itemId, 'approved']);
    if (approved.length) return res.status(400).json({ message: 'This item already has an approved claim' });
    const [mine] = await pool.query('SELECT id FROM claims WHERE itemId=? AND claimantId=? AND status IN (?,?)', [itemId, req.user.id, 'pending', 'approved']);
    if (mine.length) return res.status(400).json({ message: 'You already have a pending claim for this item' });
    const claim = { id: Date.now().toString(), itemId, itemTitle: item.title, claimantId: req.user.id, claimantName: req.user.name, claimantEmail: req.user.email, evidence, status: 'pending', adminReason: '' };
    await pool.query('INSERT INTO claims (id,itemId,itemTitle,claimantId,claimantName,claimantEmail,evidence,status,adminReason) VALUES (?,?,?,?,?,?,?,?,?)',
      [claim.id, claim.itemId, claim.itemTitle, claim.claimantId, claim.claimantName, claim.claimantEmail, claim.evidence, claim.status, claim.adminReason]);
    res.status(201).json(claim);
  } catch (e) { console.error(e); res.status(500).json({ message: 'Server error' }); }
});
app.get('/api/claims/my', auth, async (req, res) => {
  const [rows] = await pool.query('SELECT * FROM claims WHERE claimantId=? ORDER BY createdAt DESC', [req.user.id]);
  res.json(rows);
});
app.get('/api/claims', auth, adminOnly, async (req, res) => {
  const [rows] = await pool.query('SELECT * FROM claims ORDER BY createdAt DESC');
  res.json(rows);
});
app.put('/api/claims/:id/review', auth, adminOnly, async (req, res) => {
  const [rows] = await pool.query('SELECT * FROM claims WHERE id=?', [req.params.id]);
  if (!rows.length) return res.status(404).json({ message: 'Claim not found' });
  const { status, adminReason } = req.body;
  if (!['approved', 'rejected'].includes(status)) return res.status(400).json({ message: 'Status must be approved or rejected' });
  if (status === 'approved') {
    const [other] = await pool.query('SELECT id FROM claims WHERE itemId=? AND status=? AND id!=?', [rows[0].itemId, 'approved', req.params.id]);
    if (other.length) return res.status(400).json({ message: 'Another claim already approved for this item' });
  }
  await pool.query('UPDATE claims SET status=?, adminReason=? WHERE id=?', [status, adminReason || '', req.params.id]);
  if (status === 'approved') await pool.query('UPDATE items SET status=? WHERE id=?', ['approved', rows[0].itemId]);
  const [updated] = await pool.query('SELECT * FROM claims WHERE id=?', [req.params.id]);
  res.json(updated[0]);
});
app.put('/api/claims/:id/return', auth, adminOnly, async (req, res) => {
  const [rows] = await pool.query('SELECT * FROM claims WHERE id=?', [req.params.id]);
  if (!rows.length) return res.status(404).json({ message: 'Claim not found' });
  if (rows[0].status !== 'approved') return res.status(400).json({ message: 'Only an approved claim can be marked as returned' });
  await pool.query('UPDATE claims SET status=? WHERE id=?', ['returned', req.params.id]);
  await pool.query('UPDATE items SET status=? WHERE id=?', ['returned', rows[0].itemId]);
  const [updated] = await pool.query('SELECT * FROM claims WHERE id=?', [req.params.id]);
  res.json(updated[0]);
});

// --- ADMIN ---
app.get('/api/admin/reports', auth, adminOnly, async (req, res) => {
  const [rows] = await pool.query('SELECT * FROM items ORDER BY createdAt DESC');
  res.json(rows);
});
app.put('/api/admin/reports/:id', auth, adminOnly, async (req, res) => {
  const { status } = req.body;
  await pool.query('UPDATE items SET status=? WHERE id=?', [status, req.params.id]);
  res.json({ message: 'Report updated' });
});
app.get('/api/admin/claims', auth, adminOnly, async (req, res) => {
  const [rows] = await pool.query('SELECT * FROM claims ORDER BY createdAt DESC');
  res.json(rows);
});
app.put('/api/admin/claims/:id/approve', auth, adminOnly, async (req, res) => {
  await pool.query('UPDATE claims SET status=? WHERE id=?', ['approved', req.params.id]);
  res.json({ message: 'Claim approved' });
});
app.put('/api/admin/claims/:id/reject', auth, adminOnly, async (req, res) => {
  await pool.query('UPDATE claims SET status=? WHERE id=?', ['rejected', req.params.id]);
  res.json({ message: 'Claim rejected' });
});

app.listen(PORT, () => console.log(`Server running on port ${PORT}`));

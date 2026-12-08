const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 5000;
const JWT_SECRET = process.env.JWT_SECRET || 'ucu-lost-found-secret-2026';
const DB_FILE = path.join(__dirname, 'db.json');

let db = { users: [], items: [], claims: [] };
if (fs.existsSync(DB_FILE)) {
  try { 
    db = JSON.parse(fs.readFileSync(DB_FILE, 'utf8')); 
    if(!db.claims) db.claims = [];
    if(!db.items) db.items = [];
    if(!db.users) db.users = [];
  } catch(e) {}
}
function saveDB() { fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2)); }

function auth(req, res, next) {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ message: 'No token' });
  try { req.user = jwt.verify(token, JWT_SECRET); next(); }
  catch { return res.status(401).json({ message: 'Invalid token' }); }
}

function adminOnly(req, res, next) {
  if (req.user.role !== 'admin') return res.status(403).json({ message: 'Admin only' });
  next();
}

// Hide private fields from public list
function publicItem(item) {
  const { privateDetails, contact, ...rest } = item;
  return rest;
}

app.get('/api/health', (req, res) => res.json({ status: 'Backend running', users: db.users.length, items: db.items.length, claims: db.claims.length }));

// --- AUTH ---
app.post('/api/auth/register', async (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password) return res.status(400).json({ message: 'All fields required' });
  if (db.users.find(u => u.email.toLowerCase() === email.toLowerCase()))
    return res.status(400).json({ message: 'Email already registered' });
  const hashed = await bcrypt.hash(password, 10);
  // Admin is ONLY this email - everyone else is student
  const role = (email.toLowerCase() === 'admin@ucu.ac.ug' || email.toLowerCase() === 'newadmin@ucu.ac.ug') ? 'admin' : 'student';
  const user = { id: Date.now().toString(), name, email, password: hashed, role, createdAt: new Date() };
  db.users.push(user); saveDB();
  const token = jwt.sign({ id: user.id, name, email, role }, JWT_SECRET, { expiresIn: '7d' });
  res.json({ token, user: { id: user.id, name, email, role } });
});

app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body;
  const user = db.users.find(u => u.email.toLowerCase() === email.toLowerCase());
  if (!user) return res.status(400).json({ message: 'User not found. Register first.' });
  const ok = await bcrypt.compare(password, user.password);
  if (!ok) return res.status(400).json({ message: 'Wrong password' });
  // Fix old users who have no role
 if(!user.role) { user.role = (user.email.toLowerCase() === 'admin@ucu.ac.ug' || user.email.toLowerCase() === 'newadmin@ucu.ac.ug') ? 'admin' : 'student'; saveDB(); }
  const token = jwt.sign({ id: user.id, name: user.name, email: user.email, role: user.role }, JWT_SECRET, { expiresIn: '7d' });
  res.json({ token, user: { id: user.id, name: user.name, email: user.email, role: user.role } });
});

// --- ITEMS ---
app.get('/api/items', (req, res) => res.json(db.items.slice().reverse().map(publicItem)));

app.get('/api/items/my', auth, (req, res) => {
  res.json(db.items.filter(i => i.ownerId === req.user.id).reverse());
});

app.get('/api/items/:id', auth, (req, res) => {
  const item = db.items.find(i => i.id === req.params.id);
  if(!item) return res.status(404).json({ message: 'Item not found' });
  // Only owner + admin see privateDetails
  if(item.ownerId === req.user.id || req.user.role === 'admin') return res.json(item);
  return res.json(publicItem(item));
});

app.post('/api/items', auth, (req, res) => {
  const { title, category, description, location, date, type, contact, image, privateDetails } = req.body;
  if (!title) return res.status(400).json({ message: 'Title required' });
  const item = {
    id: Date.now().toString(),
    title, category: category || 'Other', description: description || '',
    location: location || '', date: date || new Date().toISOString().split('T')[0],
    type: type || 'lost', contact: contact || req.user.email, image: image || '',
    privateDetails: privateDetails || '',
    status: 'open', ownerId: req.user.id, ownerName: req.user.name, createdAt: new Date()
  };
  db.items.push(item); saveDB();
  res.status(201).json(item);
});

app.put('/api/items/:id', auth, (req, res) => {
  const item = db.items.find(i => i.id === req.params.id);
  if(!item) return res.status(404).json({ message: 'Item not found' });
  if(item.ownerId !== req.user.id && req.user.role !== 'admin')
    return res.status(403).json({ message: 'You can only edit your own report' });
  const { title, category, description, location, date, type, privateDetails } = req.body;
  if(title) item.title = title;
  if(category) item.category = category;
  if(description !== undefined) item.description = description;
  if(location !== undefined) item.location = location;
  if(date) item.date = date;
  if(type) item.type = type;
  if(privateDetails !== undefined) item.privateDetails = privateDetails;
  saveDB(); res.json(item);
});

app.delete('/api/items/:id', auth, (req, res) => {
  const item = db.items.find(i => i.id === req.params.id);
  if(!item) return res.status(404).json({ message: 'Item not found' });
  if(item.ownerId !== req.user.id && req.user.role !== 'admin')
    return res.status(403).json({ message: 'You can only delete your own report' });
  db.items = db.items.filter(i => i.id !== req.params.id);
  saveDB(); res.json({ message: 'Deleted' });
});

// --- CLAIMS ---
app.post('/api/claims', auth, (req, res) => {
  const { itemId, evidence } = req.body;
  if(!itemId || !evidence) return res.status(400).json({ message: 'Item and evidence required' });
  const item = db.items.find(i => i.id === itemId);
  if(!item) return res.status(404).json({ message: 'Item not found' });
  if(item.type !== 'found') return res.status(400).json({ message: 'You can only claim found items' });
  if(item.ownerId === req.user.id) return res.status(400).json({ message: 'You cannot claim an item you reported as found' });
  if(item.status === 'returned') return res.status(400).json({ message: 'This item has already been returned. No more claims.' });
  if(db.claims.find(c => c.itemId === itemId && c.status === 'approved'))
    return res.status(400).json({ message: 'This item already has an approved claim' });
  if(db.claims.find(c => c.itemId === itemId && c.claimantId === req.user.id && (c.status === 'pending' || c.status === 'approved')))
    return res.status(400).json({ message: 'You already have a pending claim for this item' });

  const claim = {
    id: Date.now().toString(), itemId, itemTitle: item.title,
    claimantId: req.user.id, claimantName: req.user.name, claimantEmail: req.user.email,
    evidence, status: 'pending', adminReason: '', createdAt: new Date()
  };
  db.claims.push(claim); saveDB();
  res.status(201).json(claim);
});

app.get('/api/claims/my', auth, (req, res) => {
  res.json(db.claims.filter(c => c.claimantId === req.user.id).reverse());
});

app.get('/api/claims', auth, adminOnly, (req, res) => {
  res.json(db.claims.slice().reverse());
});

// Admin approve / reject
app.put('/api/claims/:id/review', auth, adminOnly, (req, res) => {
  const claim = db.claims.find(c => c.id === req.params.id);
  if(!claim) return res.status(404).json({ message: 'Claim not found' });
  const { status, adminReason } = req.body;
  if(!['approved','rejected'].includes(status)) return res.status(400).json({ message: 'Status must be approved or rejected' });
  if(status === 'approved' && db.claims.find(c => c.itemId === claim.itemId && c.status === 'approved' && c.id !== claim.id))
    return res.status(400).json({ message: 'Another claim already approved for this item' });
  claim.status = status;
  claim.adminReason = adminReason || '';
  // If approved, mark item as approved (not yet returned)
  if(status === 'approved') {
    const item = db.items.find(i => i.id === claim.itemId);
    if(item) item.status = 'approved';
  }
  saveDB(); res.json(claim);
});

// Admin confirm return - ONLY after collection
app.put('/api/claims/:id/return', auth, adminOnly, (req, res) => {
  const claim = db.claims.find(c => c.id === req.params.id);
  if(!claim) return res.status(404).json({ message: 'Claim not found' });
  if(claim.status !== 'approved') return res.status(400).json({ message: 'Only an approved claim can be marked as returned' });
  claim.status = 'returned';
  const item = db.items.find(i => i.id === claim.itemId);
  if(item) item.status = 'returned';
  saveDB(); res.json(claim);
});

// --- ADMIN ONLY ---
function requireAdmin(req, res, next) {
  const user = req.user; // from your auth middleware, or decode token
  if (!user || user.role !== 'admin') return res.status(403).json({ error: 'Access Denied - Admin only' });
  next();
}

// Manage Reports
app.get('/api/admin/reports', requireAdmin, async (req, res) => {
  const [rows] = await db.query(`SELECT * FROM reports ORDER BY created_at DESC`);
  res.json(rows);
});
app.put('/api/admin/reports/:id', requireAdmin, async (req, res) => {
  const { status } = req.body; // approved / rejected / resolved
  await db.query(`UPDATE reports SET status=? WHERE id=?`, [status, req.params.id]);
  res.json({ message: 'Report updated' });
});

// Manage Claims
app.get('/api/admin/claims', requireAdmin, async (req, res) => {
  const [rows] = await db.query(`
    SELECT c.*, r.title AS item_title FROM claims c
    LEFT JOIN reports r ON c.report_id = r.id
    ORDER BY c.created_at DESC`);
  res.json(rows);
});
app.put('/api/admin/claims/:id/approve', requireAdmin, async (req, res) => {
  await db.query(`UPDATE claims SET status='approved' WHERE id=?`, [req.params.id]);
  res.json({ message: 'Claim approved' });
});
app.put('/api/admin/claims/:id/reject', requireAdmin, async (req, res) => {
  await db.query(`UPDATE claims SET status='rejected' WHERE id=?`, [req.params.id]);
  res.json({ message: 'Claim rejected' });
});
app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
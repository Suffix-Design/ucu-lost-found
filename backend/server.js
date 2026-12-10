const express = require('express');
const cors = require('cors');
const mysql = require('mysql2');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const multer = require('multer');
const path = require('path');

const app = express();
app.use(cors());
app.use(express.json());
const db = mysql.createPool({
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'railway',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
    enableKeepAlive: true,
    keepAliveInitialDelay: 0
});
});
  queueLimit: 0,
  enableKeepAlive: true,
  keepAliveInitialDelay: 0
});

// Health check
app.get('/', (req, res) => {
  res.send('UCU Lost and Found API is running!');
});

// ================= AUTH =================

// Register
app.post('/api/auth/register', (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password) {
    return res.status(400).json({ error: 'Name, email and password are required' });
  }
  const hashed = bcrypt.hashSync(password, 10);
  const sql = 'INSERT INTO users (name, email, password) VALUES (?, ?, ?)';
  db.query(sql, [name, email, hashed], (err, result) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ message: 'Registered successfully', id: result.insertId, name, email });
  });
});

// Login
app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required' });
  }
  db.query('SELECT * FROM users WHERE email = ?', [email], (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    if (results.length === 0) return res.status(401).json({ error: 'User not found' });

    const user = results[0];
    const ok = bcrypt.compareSync(password, user.password);
    if (!ok) return res.status(401).json({ error: 'Wrong password' });

    res.json({
      message: 'Login successful',
      user: { id: user.id, name: user.name, email: user.email, role: user.role, token: 'user-' + user.id }
    });
  });
});

// ================= ITEMS =================

// Get all items
app.get('/api/items', (req, res) => {
  db.query('SELECT * FROM items ORDER BY id DESC', (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(results);
  });
});

// Add Lost / Found item
app.post('/api/items', (req, res) => {
  const { title, description, category, location, status, user_id, image, date_reported } = req.body;

  if (!title) return res.status(400).json({ error: 'Title is required' });

  let finalDescription = description || '';
  if (req.body.contact) {
    finalDescription += `\nContact: ${req.body.contact}`;
  }

  const sql = 'INSERT INTO items (title, description, category, location, status, user_id, image, date_reported) VALUES (?, ?, ?, ?, ?, ?, ?, ?)';
  db.query(sql, [
    title,
    finalDescription,
    category || null,
    location || null,
    status || 'lost',
    user_id || null,
    image || null,
    date_reported || new Date().toISOString().slice(0, 10)
  ], (err, result) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ message: 'Item added successfully', id: result.insertId });
  });
});

// Get single item
app.get('/api/items/:id', (req, res) => {
  db.query('SELECT * FROM items WHERE id = ?', [req.params.id], (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    if (results.length === 0) return res.status(404).json({ error: 'Item not found' });
    res.json(results[0]);
  });
});

// Delete item
app.delete('/api/items/:id', (req, res) => {
  db.query('DELETE FROM items WHERE id = ?', [req.params.id], (err, result) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ message: 'Item deleted' });
  });
});

// Update item status (claimed / found)
app.put('/api/items/:id', (req, res) => {
  const { status } = req.body;
  db.query('UPDATE items SET status = ? WHERE id = ?', [status, req.params.id], (err) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ message: 'Item updated' });
  });
});

const { registerClaimRoutes } = require('./admin-claims');
registerClaimRoutes(app, db);

const PORT = process.env.PORT || 5000;

// ===== ADMIN - MANAGE REPORTS =====
app.get('/api/admin/reports', (req, res) => {
  db.query(`SELECT * FROM items ORDER BY id DESC`, (err, rows) => {
    if (err) { console.log(err); return res.status(500).json({ error: 'Failed to load reports' }); }
    res.json(rows);
  });
});

app.put('/api/admin/reports/:id', (req, res) => {
  const { status } = req.body;
  db.query(`UPDATE items SET status=? WHERE id=?`, [status, req.params.id], (err) => {
    if (err) { console.log(err); return res.status(500).json({ error: 'Failed to update report' }); }
    res.json({ message: 'Report updated' });
  });
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

// Admin claims + reports - plugs into server.js, no JWT needed
function authUserId(req) {
  const h = req.headers.authorization || '';
  const token = h.replace('Bearer ', '').trim();
  let m = token.match(/^user-(\d+)$/);
  if (m) return parseInt(m[1]);
  m = token.match(/^(\d+)$/);
  if (m) return parseInt(m[1]);
  if (req.body && (req.body.userId || req.body.user_id)) return parseInt(req.body.userId || req.body.user_id);
  if (req.query && req.query.userId) return parseInt(req.query.userId);
  return null;
}

function registerClaimRoutes(app, db) {
  db.query(`CREATE TABLE IF NOT EXISTS claims (
    id INT AUTO_INCREMENT PRIMARY KEY,
    item_id INT, user_id INT, message TEXT,
    status ENUM('pending','approved','rejected','returned') DEFAULT 'pending',
    admin_reason TEXT, created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
  )`);
  db.query(`ALTER TABLE claims ADD COLUMN admin_reason TEXT`, () => {});
  db.query(`ALTER TABLE claims MODIFY status ENUM('pending','approved','rejected','returned') DEFAULT 'pending'`);

  app.post('/api/claims', (req, res) => {
    const itemId = req.body.itemId || req.body.item_id;
    const evidence = req.body.evidence || req.body.message || req.body.proof || '';
    let userId = authUserId(req);
    const finish = () => {
      if (!itemId) return res.status(400).json({ message: 'itemId required' });
      if (!userId) return res.status(401).json({ message: 'Please login first' });
      db.query('INSERT INTO claims (item_id, user_id, message, status) VALUES (?,?,?,\'pending\')',
        [itemId, userId, evidence], (e, r) => {
          if (e) return res.status(500).json({ message: e.message });
          res.json({ message: 'Claim sent! Admin will review it.', id: r.insertId });
        });
    };
    if (!userId && req.body.email) {
      db.query('SELECT id FROM users WHERE email=?', [req.body.email], (e, rows) => {
        if (rows && rows[0]) userId = rows[0].id;
        finish();
      });
    } else finish();
  });

  const listSql = `SELECT c.id, c.item_id AS itemId, c.item_id,
    i.title AS itemTitle, u.name AS claimerName, u.email AS claimerEmail,
    c.message AS evidence, c.message, c.status, c.admin_reason AS adminReason,
    c.created_at FROM claims c
    LEFT JOIN items i ON i.id=c.item_id
    LEFT JOIN users u ON u.id=c.user_id ORDER BY c.created_at DESC`;

  app.get('/api/claims', (req, res) => {
    db.query(listSql, (e, rows) => {
      if (e) return res.status(500).json({ message: e.message });
      res.json(rows);
    });
  });

  app.get('/api/claims/my', (req, res) => {
    const userId = authUserId(req);
    if (!userId) return res.json([]);
    db.query(listSql.replace('ORDER BY', 'WHERE c.user_id=? ORDER BY'), [userId], (e, rows) => {
      if (e) return res.status(500).json({ message: e.message });
      res.json(rows);
    });
  });

  app.put('/api/claims/:id/review', (req, res) => {
    const status = (req.body.status || '').toLowerCase();
    const adminReason = req.body.adminReason || req.body.admin_reason || '';
    if (!['approved','rejected'].includes(status)) return res.status(400).json({ message: 'Invalid status' });
    db.query('UPDATE claims SET status=?, admin_reason=? WHERE id=?', [status, adminReason, req.params.id], (e) => {
      if (e) return res.status(500).json({ message: e.message });
      if (status === 'approved') {
        db.query('UPDATE items SET status=? WHERE id=(SELECT item_id FROM claims WHERE id=?)', ['claimed', req.params.id], () => {});
      }
      res.json({ message: status === 'approved' ? 'Claim approved' : 'Claim rejected' });
    });
  });

  app.put('/api/claims/:id/return', (req, res) => {
    db.query('UPDATE claims SET status=? WHERE id=?', ['returned', req.params.id], (e) => {
      if (e) return res.status(500).json({ message: e.message });
      db.query('UPDATE items SET status=? WHERE id=(SELECT item_id FROM claims WHERE id=?)', ['returned', req.params.id], () => {});
      res.json({ message: 'Marked as returned' });
    });
  });

  // --- ALIASES for ManageReports.jsx / MyClaims.jsx ---
  app.get('/api/admin/claims', (req, res) => {
    db.query(listSql, (e, rows) => {
      if (e) return res.status(500).json({ message: e.message });
      res.json(rows);
    });
  });

  app.get('/api/admin/reports', (req, res) => {
    db.query('SELECT * FROM items ORDER BY id DESC', (e, rows) => {
      if (e) return res.status(500).json({ message: e.message });
      res.json(rows);
    });
  });

  app.put('/api/admin/claims/:id/approve', (req, res) => {
    db.query('UPDATE claims SET status=? WHERE id=?', ['approved', req.params.id], (e) => {
      if (e) return res.status(500).json({ message: e.message });
      db.query('UPDATE items SET status=? WHERE id=(SELECT item_id FROM claims WHERE id=?)', ['claimed', req.params.id], () => {});
      res.json({ message: 'Claim approved' });
    });
  });

  app.put('/api/admin/claims/:id/reject', (req, res) => {
    db.query('UPDATE claims SET status=? WHERE id=?', ['rejected', req.params.id], (e) => {
      if (e) return res.status(500).json({ message: e.message });
      res.json({ message: 'Claim rejected' });
    });
  });
}
module.exports = { registerClaimRoutes };
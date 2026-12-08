require('dotenv').config();
const m = require('mysql2');
const c = m.createConnection({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'ucu',
  password: process.env.DB_PASSWORD || 'ucu12345',
  database: process.env.DB_NAME || 'ucu_lost_found'
});
c.query("UPDATE users SET role='admin' WHERE email LIKE '%newadmin%' OR name LIKE '%newadmin%'", (e, r) => {
  console.log('UPDATED ROWS:', e ? e.message : r.affectedRows);
  c.query("SELECT id, name, email, role FROM users WHERE email LIKE '%newadmin%' OR name LIKE '%newadmin%'", (e2, rows) => {
    console.log(rows); c.end();
  });
});
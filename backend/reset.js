const mysql = require('mysql2');
const bcrypt = require('bcryptjs');

const db = mysql.createConnection({
  host: 'localhost',
  user: 'ucu',
  password: 'ucu12345',
  database: 'ucu_lost_found'
});

// CHANGE THIS to the password you want - use only letters + numbers for now
const newPassword = 'Admin12345';

const hash = bcrypt.hashSync(newPassword, 10);

db.query('UPDATE users SET password=? WHERE email=?', [hash, 'admin@ucu.ac.ug'], (e, r) => {
  if (e) console.log('ERROR:', e.message);
  else console.log('Password reset to:', newPassword);
  process.exit();
});
const mysql = require('mysql2');
const bcrypt = require('bcryptjs');
const db = mysql.createConnection({ host: 'localhost', user: 'ucu', password: 'ucu12345', database: 'ucu_lost_found' });
const hash = bcrypt.hashSync('Admin12345', 10);
db.query('INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?) ON DUPLICATE KEY UPDATE name=?, password=?, role=?', ['New Admin', 'newadmin@ucu.ac.ug', hash, 'admin', 'New Admin', hash, 'admin'], (e, r) => {
  if (e) console.log('ERROR:', e.message);
  else console.log('NEW ADMIN CREATED! Email: innocentadimasuffix@ucu.ac.ug Password: Suffixtherollingbaby@#!331');
  process.exit();
});

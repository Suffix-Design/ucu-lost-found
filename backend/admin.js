const mysql = require('mysql2');
const bcrypt = require('bcryptjs');

const db = mysql.createConnection({
  host: 'localhost',
  user: 'ucu',
  password: 'ucu12345',
  database: 'ucu_lost_found'
});

const name = 'Adima Innocent';
const email = 'innocentadimasuffix@ucu.ac.ug';
const password = 'Suffixtherollingbaby@#!331';
const role = 'admin';

const hash = bcrypt.hashSync(password, 10);

db.query('INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?) ON DUPLICATE KEY UPDATE name=?, password=?, role=?',
  [name, email, hash, role, name, hash, role],
  (e, r) => {
    if (e) console.log('ERROR:', e.message);
    else console.log('NEW ADMIN CREATED!');
    console.log('Email:', email);
    console.log('Password:', password);
    process.exit();
  });
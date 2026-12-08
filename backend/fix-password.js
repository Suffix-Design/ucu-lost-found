require('dotenv').config();
const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');
(async () => {
  const conn = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'ucu_lost_found',
  });
  const hash = await bcrypt.hash('Admin123', 10);
  await conn.execute(`UPDATE users SET password=?, role='admin' WHERE email='newadmin@ucu.ac.ug'`, [hash]);
  console.log('Password reset to: Admin123');
  await conn.end();
})();
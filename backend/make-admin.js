require('dotenv').config();
const mysql = require('mysql2/promise');
(async () => {
  const c = await mysql.createConnection({ host: process.env.DB_HOST || 'localhost', user: process.env.DB_USER || 'root', password: process.env.DB_PASSWORD || '', database: process.env.DB_NAME || 'ucu_lost_found' });
  await c.execute("UPDATE users SET role='admin' WHERE email='innocent@ucu.ac.ug'");
  console.log('Innocent is now admin');
  await c.end();
})();
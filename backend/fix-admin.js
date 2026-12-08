require('dotenv').config();
const mysql = require('mysql2/promise');

(async () => {
  const conn = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'ucu_lost_found',
  });
  await conn.execute(`UPDATE users SET role='admin' WHERE email='newadmin@ucu.ac.ug'`);
  const [rows] = await conn.execute(`SELECT id, name, email, role FROM users WHERE email='newadmin@ucu.ac.ug'`);
  console.log(rows);
  await conn.end();
  console.log('DONE - role is now admin');
})();
require('dotenv').config();
const mysql = require('mysql2/promise');
(async () => {
  const conn = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'ucu_lost_found',
  });
  const [tables] = await conn.query(`SHOW TABLES`);
  console.log(tables);
  for (const t of tables) {
    const name = Object.values(t)[0];
    const [cols] = await conn.query(`DESCRIBE ${name}`);
    console.log('---', name, cols.map(c=>c.Field+':'+c.Type).join(', '));
  }
  await conn.end();
})();
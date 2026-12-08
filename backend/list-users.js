const mysql = require('mysql2/promise');
async function run() {
  const db = await mysql.createConnection({
    host: 'localhost', user: 'ucu', password: 'ucu12345', database: 'ucu_lost_found'
  });
  const [rows] = await db.execute('SELECT id, name, email FROM users');
  console.log(rows);
  await db.end();
}
run().catch(e => console.log('DB ERROR:', e.message));

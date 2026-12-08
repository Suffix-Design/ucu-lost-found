const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');
async function run() {
  const email = process.argv[2];
  const newPassword = process.argv[3] || '123456';
  if (!email) { console.log('Usage: node reset-password.js email@ucu.ac.ug newpassword'); return; }
  const db = await mysql.createConnection({
    host: 'localhost', user: 'ucu', password: 'ucu12345', database: 'ucu_lost_found'
  });
  const hash = await bcrypt.hash(newPassword, 10);
  const [r] = await db.execute('UPDATE users SET password = ? WHERE email = ?', [hash, email]);
  console.log('Updated rows:', r.affectedRows);
  console.log(`Now login with: ${email} / ${newPassword}`);
  await db.end();
}
run().catch(e => console.log('DB ERROR:', e.message));

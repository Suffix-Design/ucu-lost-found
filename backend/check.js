const mysql = require('mysql2');
const db = mysql.createConnection({ host: 'localhost', user: 'ucu', password: 'ucu12345', database: 'ucu_lost_found' });
db.query('DESCRIBE items', (err, res) => {
  if (err) { console.log('ERROR:', err.message); process.exit(); }
  console.log(res);
  process.exit();
});

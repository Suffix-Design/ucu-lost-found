require('dotenv').config({ path: __dirname + '/.env' });
const mysql = require('mysql2/promise');

(async () => {
  const conn = await mysql.createConnection({
    host: process.env.DB_HOST,
    port: process.env.DB_PORT || 3306,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    ssl: { rejectUnauthorized: false },
  });
  console.log('Connected to DB:', process.env.DB_NAME);

  const [cols] = await conn.query(
    "SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA = ? AND TABLE_NAME = 'users' AND COLUMN_NAME = 'role'",
    [process.env.DB_NAME]
  );

  if (cols.length > 0) {
    console.log('role column already exists - nothing to do');
  } else {
    await conn.query(
      "ALTER TABLE users ADD COLUMN role VARCHAR(20) NOT NULL DEFAULT 'student'"
    );
    console.log('Added role column to users');
  }

  // Make sure existing users get a role
  await conn.query("UPDATE users SET role = 'student' WHERE role IS NULL OR role = ''");
  console.log('Done');
  await conn.end();
})().catch((e) => { console.error(e); process.exit(1); });

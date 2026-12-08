const mysql = require('mysql2/promise');
const dotenv = require('dotenv');
dotenv.config({ path: './config/.env' });

async function run() {
  const pool = mysql.createPool({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'ucu_lost_found',
  });
  try {
    await pool.query(`ALTER TABLE users ADD COLUMN role VARCHAR(20) DEFAULT 'student'`).catch(e => console.log('role:', e.message));
    await pool.query(`ALTER TABLE items ADD COLUMN privateDetails TEXT`).catch(e => console.log('privateDetails:', e.message));
    await pool.query(`
      CREATE TABLE IF NOT EXISTS claims (
        id VARCHAR(50) PRIMARY KEY,
        itemId VARCHAR(50) NOT NULL,
        itemTitle VARCHAR(255),
        claimantId VARCHAR(50) NOT NULL,
        claimantName VARCHAR(255),
        claimantEmail VARCHAR(255),
        evidence TEXT NOT NULL,
        status VARCHAR(20) DEFAULT 'pending',
        adminReason TEXT,
        createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);
    console.log('✅ Tables updated for Claims + Admin');
  } catch(e) { console.log('Error:', e.message); }
  process.exit();
}
run();
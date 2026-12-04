require('dotenv').config();

let mode = null; // 'mysql' | 'sqlite'
let pool = null;
let sqliteDb = null;

const schema = (id) => [
  `CREATE TABLE IF NOT EXISTS users (
    id ${id},
    email VARCHAR(150) NOT NULL UNIQUE,
    name VARCHAR(150) NOT NULL,
    role VARCHAR(20) NOT NULL,
    year_of_study VARCHAR(50),
    department VARCHAR(100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
  )`,
  // Ek user, ek centre, ek review
  `CREATE TABLE IF NOT EXISTS reviews (
    id ${id},
    email_id VARCHAR(150) NOT NULL,
    centre VARCHAR(100) NOT NULL,
    overall INT NOT NULL,
    cleanliness INT NOT NULL,
    water INT NOT NULL,
    seating INT NOT NULL,
    staff INT NOT NULL,
    infrastructure INT NOT NULL,
    title VARCHAR(120) NOT NULL,
    pros VARCHAR(1000) NOT NULL,
    cons VARCHAR(1000) NOT NULL,
    recommend INT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE (email_id, centre)
  )`,
  `CREATE TABLE IF NOT EXISTS review_votes (
    review_id INT NOT NULL,
    email_id VARCHAR(150) NOT NULL,
    UNIQUE (review_id, email_id)
  )`,
];

async function connect() {
  const { DB_HOST, DB_USER, DB_PASS, DB_NAME } = process.env;
  if (DB_HOST && DB_USER && DB_NAME) {
    try {
      const mysql = require('mysql2/promise');
      pool = mysql.createPool({ host: DB_HOST, user: DB_USER, password: DB_PASS || '', database: DB_NAME });
      for (const sql of schema('INT AUTO_INCREMENT PRIMARY KEY')) await pool.query(sql);
      mode = 'mysql';
      console.log('[db] Connected to MySQL');
      return;
    } catch (err) {
      console.warn('[db] MySQL connection failed, falling back to SQLite:', err.message);
    }
  }
  const sqlite3 = require('sqlite3');
  const { open } = require('sqlite');
  sqliteDb = await open({ filename: process.env.SQLITE_FILE || './evalease.db', driver: sqlite3.Database });
  for (const sql of schema('INTEGER PRIMARY KEY AUTOINCREMENT')) await sqliteDb.exec(sql);
  mode = 'sqlite';
  console.log('[db] Using SQLite');
}

// '?' placeholders dono databases me chalte hain
async function query(sql, params = []) {
  if (mode === 'mysql') {
    const [rows] = await pool.execute(sql, params);
    return rows;
  }
  if (mode === 'sqlite') {
    if (sql.trim().toUpperCase().startsWith('SELECT')) return sqliteDb.all(sql, params);
    const result = await sqliteDb.run(sql, params);
    return { insertId: result.lastID, affectedRows: result.changes };
  }
  throw new Error('Database not connected yet');
}

module.exports = { connect, query, getMode: () => mode };

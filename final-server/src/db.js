// Database layer: SQLite via better-sqlite3.
// All DDL is written in MySQL-compatible syntax where possible
// (AUTOINCREMENT is the SQLite spelling of AUTO_INCREMENT).
const Database = require('better-sqlite3');
const path = require('path');
const fs = require('fs');

const dataDir = path.join(__dirname, '..', 'data');
if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });

const db = new Database(path.join(dataDir, 'app.db'));
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

function initDb() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username VARCHAR(50) UNIQUE NOT NULL,
      password VARCHAR(100) NOT NULL,
      name VARCHAR(50) NOT NULL DEFAULT '',
      role VARCHAR(20) NOT NULL DEFAULT 'student',
      avatar VARCHAR(255) DEFAULT '',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS lost_found (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      type VARCHAR(10) NOT NULL CHECK (type IN ('lost','found')),
      title VARCHAR(100) NOT NULL,
      category VARCHAR(30) NOT NULL DEFAULT '其他',
      description TEXT DEFAULT '',
      location VARCHAR(100) DEFAULT '',
      contact VARCHAR(100) DEFAULT '',
      image VARCHAR(255) DEFAULT '',
      status VARCHAR(20) NOT NULL DEFAULT 'open' CHECK (status IN ('open','resolved','closed')),
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id)
    );
    CREATE INDEX IF NOT EXISTS idx_lf_type ON lost_found(type, status);
    CREATE INDEX IF NOT EXISTS idx_lf_created ON lost_found(created_at);

    CREATE TABLE IF NOT EXISTS activities (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title VARCHAR(100) NOT NULL,
      cover VARCHAR(255) DEFAULT '',
      description TEXT DEFAULT '',
      location VARCHAR(100) DEFAULT '',
      start_time DATETIME NOT NULL,
      end_time DATETIME NOT NULL,
      quota INTEGER NOT NULL DEFAULT 0,
      created_by INTEGER,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (created_by) REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS enrollments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      activity_id INTEGER NOT NULL,
      user_id INTEGER NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      UNIQUE (activity_id, user_id),
      FOREIGN KEY (activity_id) REFERENCES activities(id),
      FOREIGN KEY (user_id) REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS courses (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      name VARCHAR(100) NOT NULL,
      teacher VARCHAR(50) DEFAULT '',
      location VARCHAR(100) DEFAULT '',
      weekday INTEGER NOT NULL CHECK (weekday BETWEEN 1 AND 7),
      start_section INTEGER NOT NULL,
      end_section INTEGER NOT NULL,
      weeks VARCHAR(50) NOT NULL DEFAULT '1-16',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS notices (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title VARCHAR(100) NOT NULL,
      content TEXT DEFAULT '',
      publisher VARCHAR(50) DEFAULT '管理员',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `);
}

module.exports = { db, initDb };

const Database = require('better-sqlite3');
const path = require('path');

const db = new Database(path.join(__dirname, '..', 'books.db'));

db.exec(`
  CREATE TABLE IF NOT EXISTS books (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL DEFAULT '',
    author TEXT NOT NULL DEFAULT '',
    total_pages INTEGER DEFAULT 0,
    pages_read INTEGER DEFAULT 0,
    status TEXT DEFAULT 'not_started',
    rating INTEGER DEFAULT 0,
    genre TEXT DEFAULT '',
    description TEXT DEFAULT '',
    cover_image TEXT DEFAULT '',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )
`);

module.exports = db;

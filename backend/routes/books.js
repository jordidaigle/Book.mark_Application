const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const db = require('../db');

const router = express.Router();

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadsDir = path.join(__dirname, '..', '..', 'uploads');
    if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir);
    cb(null, uploadsDir);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, `book-${req.params.id}-${Date.now()}${ext}`);
  }
});
const upload = multer({ storage, limits: { fileSize: 5 * 1024 * 1024 } });

router.get('/', (req, res) => {
  const books = db.prepare('SELECT * FROM books ORDER BY created_at DESC').all();
  res.json(books);
});

router.post('/', (req, res) => {
  const stmt = db.prepare(`
    INSERT INTO books (title, author, total_pages, pages_read, status, rating, genre, description, cover_image)
    VALUES ('', '', 0, 0, 'not_started', 0, '', '', '')
  `);
  const result = stmt.run();
  const book = db.prepare('SELECT * FROM books WHERE id = ?').get(result.lastInsertRowid);
  res.status(201).json(book);
});

router.put('/:id', (req, res) => {
  const { title, author, total_pages, pages_read, status, rating, genre, description } = req.body;
  db.prepare(`
    UPDATE books SET
      title = ?, author = ?, total_pages = ?, pages_read = ?,
      status = ?, rating = ?, genre = ?, description = ?
    WHERE id = ?
  `).run(title, author, total_pages ?? 0, pages_read ?? 0, status, rating ?? 0, genre, description, req.params.id);
  const book = db.prepare('SELECT * FROM books WHERE id = ?').get(req.params.id);
  res.json(book);
});

router.post('/:id/cover', upload.single('cover'), (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'No file uploaded' });
  const imagePath = `/uploads/${req.file.filename}`;
  db.prepare('UPDATE books SET cover_image = ? WHERE id = ?').run(imagePath, req.params.id);
  res.json({ cover_image: imagePath });
});

router.delete('/:id', (req, res) => {
  db.prepare('DELETE FROM books WHERE id = ?').run(req.params.id);
  res.json({ success: true });
});

module.exports = router;

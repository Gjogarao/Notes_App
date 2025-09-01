const express = require('express');
const router = express.Router();
const mysql = require('mysql2/promise');

// MySQL pool (should be the same as in auth.js)
const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'notes_app',
});

// Middleware to simulate authentication (replace with JWT verify)
const authMiddleware = (req, res, next) => {
  // For demo, accept userId in headers (replace with real auth)
  const userId = req.headers.userid;
  if (!userId) return res.status(401).json({ error: 'Unauthorized' });
  req.userId = userId;
  next();
};

router.use(authMiddleware);

// Get notes of logged-in user
router.get('/', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM notes WHERE user_id = ?', [req.userId]);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: 'Database error' });
  }
});

// Create new note
router.post('/', async (req, res) => {
  const { content } = req.body;
  if (!content) return res.status(400).json({ error: 'Content is required' });

  try {
    const [result] = await pool.query('INSERT INTO notes (user_id, content) VALUES (?, ?)', [
      req.userId,
      content,
    ]);
    res.json({ id: result.insertId, content });
  } catch (err) {
    res.status(500).json({ error: 'Database error' });
  }
});

// Delete a note
router.delete('/:id', async (req, res) => {
  const noteId = req.params.id;
  try {
    await pool.query('DELETE FROM notes WHERE id = ? AND user_id = ?', [noteId, req.userId]);
    res.json({ message: 'Note deleted' });
  } catch (err) {
    res.status(500).json({ error: 'Database error' });
  }
});

module.exports = router;

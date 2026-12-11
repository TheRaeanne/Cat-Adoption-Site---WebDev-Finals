const express = require('express');
const db = require('../db');

const router = express.Router();

// GET /api/faqs?category=
router.get('/', (req, res) => {
  const categories = db
    .prepare('SELECT DISTINCT category FROM faqs ORDER BY category')
    .all()
    .map((r) => r.category);

  const faqs = req.query.category
    ? db
        .prepare('SELECT * FROM faqs WHERE category = ? COLLATE NOCASE ORDER BY faq_id')
        .all(req.query.category)
    : db.prepare('SELECT * FROM faqs ORDER BY faq_id').all();

  res.json({ categories, faqs });
});

// POST /api/faqs
router.post('/', (req, res) => {
  const question = req.body.question?.trim();
  const answer = req.body.answer?.trim();
  const category = req.body.category?.trim();

  if (!question || !answer || !category) {
    return res.status(400).json({ error: 'question, answer, and category are required' });
  }

  try {
    const info = db
      .prepare('INSERT INTO faqs (question, answer, category) VALUES (?, ?, ?)')
      .run(question, answer, category);

    const created = db
      .prepare('SELECT * FROM faqs WHERE faq_id = ?')
      .get(info.lastInsertRowid);

    res.status(201).json(created);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;

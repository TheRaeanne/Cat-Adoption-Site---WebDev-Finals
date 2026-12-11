const express = require('express');
const db = require('../db');
const { requireShelterKey } = require('../authHelpers');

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

// POST /api/faqs  (shelter/admin only: send the x-shelter-key header)
router.post('/', requireShelterKey, (req, res) => {
  const body = req.body || {};
  const text = (v) => (typeof v === 'string' ? v.trim() : '');
  const question = text(body.question);
  const answer = text(body.answer);
  const category = text(body.category);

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
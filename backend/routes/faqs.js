const express = require('express');
const db = require('../db');

const router = express.Router();

// GET /api/faqs?category=
router.get('/', (req, res) => {
  const categories = db.prepare('SELECT DISTINCT category FROM faqs ORDER BY category').all().map((r) => r.category);
  const faqs = req.query.category
    ? db.prepare('SELECT * FROM faqs WHERE category = ? COLLATE NOCASE ORDER BY faq_id').all(req.query.category)
    : db.prepare('SELECT * FROM faqs ORDER BY faq_id').all();
  res.json({ categories, faqs });
});

module.exports = router;
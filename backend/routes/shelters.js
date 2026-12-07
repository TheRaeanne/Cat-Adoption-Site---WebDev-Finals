const express = require('express');
const db = require('../db');
const { ageLabel } = require('../utils');

const router = express.Router();

// GET /api/shelters?location=&q=
router.get('/', (req, res) => {
  const where = [];
  const params = [];
  if (req.query.location) { where.push('s.city LIKE ?'); params.push(`%${req.query.location}%`); }
  if (req.query.q) {
    where.push('(s.name LIKE ? OR s.address LIKE ? OR s.city LIKE ?)');
    const like = `%${req.query.q}%`;
    params.push(like, like, like);
  }
  const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';

  const shelters = db
    .prepare(
      `SELECT s.*,
         (SELECT COUNT(*) FROM cats c WHERE c.shelter_id = s.shelter_id AND c.status = 'available') AS available_cats
       FROM shelters s ${whereSql}
       ORDER BY s.name COLLATE NOCASE`
    )
    .all(...params);

  res.json({ total: shelters.length, shelters });
});

// GET /api/shelters/:id  (includes its cats that are not yet adopted)
router.get('/:id', (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) return res.status(400).json({ error: 'Shelter id must be a number.' });

  const shelter = db.prepare('SELECT * FROM shelters WHERE shelter_id = ?').get(id);
  if (!shelter) return res.status(404).json({ error: 'Shelter not found.' });

  const cats = db
    .prepare(
      `SELECT cat_id, name, age_months, sex, breed, color, photo_url, status
       FROM cats WHERE shelter_id = ? AND status != 'adopted' ORDER BY name COLLATE NOCASE`
    )
    .all(id)
    .map((c) => ({ ...c, age_label: ageLabel(c.age_months) }));

  res.json({
    ...shelter,
    available_cats: cats.filter((c) => c.status === 'available').length,
    cats,
  });
});

module.exports = router;
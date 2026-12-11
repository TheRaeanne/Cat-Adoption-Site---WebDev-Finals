const express = require('express');
const db = require('../db');
const { ageLabel, ageGroup, AGE_GROUPS } = require('../utils');

const router = express.Router();

// Joins each cat to its most recent medical record
const LATEST_MEDICAL = `
  LEFT JOIN medical_records m ON m.record_id = (
    SELECT record_id FROM medical_records
    WHERE cat_id = c.cat_id
    ORDER BY record_date DESC, record_id DESC LIMIT 1
  )`;

const toBool = (v) => (v == null ? null : !!v);

function shape(row) {
  return {
    cat_id: row.cat_id,
    shelter_id: row.shelter_id,
    name: row.name,
    age_months: row.age_months,
    age_label: ageLabel(row.age_months),
    age_group: ageGroup(row.age_months),
    sex: row.sex,
    breed: row.breed,
    color: row.color,
    temperament: row.temperament,
    description: row.description,
    photo_url: row.photo_url,
    status: row.status,
    shelter_name: row.shelter_name,
    shelter_city: row.shelter_city,
    is_vaccinated: toBool(row.is_vaccinated),
    is_neutered: toBool(row.is_neutered),
  };
}

const SORTS = {
  newest: 'c.cat_id DESC',
  youngest: 'c.age_months ASC',
  oldest: 'c.age_months DESC',
  name: 'c.name COLLATE NOCASE ASC',
};

// GET /api/cats/filters  (values for the filter dropdowns)
router.get('/filters', (req, res) => {
  res.json({
    breeds: db.prepare('SELECT DISTINCT breed FROM cats WHERE breed IS NOT NULL ORDER BY breed').all().map((r) => r.breed),
    locations: db.prepare('SELECT DISTINCT city FROM shelters ORDER BY city').all().map((r) => r.city),
    sexes: ['Male', 'Female'],
    age_groups: Object.keys(AGE_GROUPS).map((g) => ({ value: g, min_months: AGE_GROUPS[g][0], max_months: AGE_GROUPS[g][1] })),
    sort_options: Object.keys(SORTS),
  });
});

// GET /api/cats?breed=&sex=&age=&location=&q=&limit=&offset=
router.get('/', (req, res) => {
  const q = req.query;
  const where = [];
  const params = [];
  const bad = (msg) => res.status(400).json({ error: msg });

  // Status: hide adopted cats unless asked
  const status = String(q.status || '').toLowerCase();
  if (['available', 'pending', 'adopted'].includes(status)) {
    where.push('c.status = ?');
    params.push(status);
  } else if (status !== 'all') {
    where.push("c.status != 'adopted'");
  }

  if (q.breed) { where.push('c.breed LIKE ?'); params.push(`%${q.breed}%`); }

  if (q.sex) {
    const sex = String(q.sex).toLowerCase();
    if (!['male', 'female'].includes(sex)) return bad('sex must be Male or Female.');
    where.push('c.sex = ? COLLATE NOCASE');
    params.push(sex);
  }

  if (q.age) {
    const ageKey = String(q.age).toLowerCase();
    const range = Object.hasOwn(AGE_GROUPS, ageKey) ? AGE_GROUPS[ageKey] : null;
    if (!range) return bad(`age must be one of: ${Object.keys(AGE_GROUPS).join(', ')}.`);
    where.push('c.age_months BETWEEN ? AND ?');
    params.push(range[0], range[1]);
  }
  if (q.min_age !== undefined) {
    if (!Number.isFinite(Number(q.min_age))) return bad('min_age must be a number (months).');
    where.push('c.age_months >= ?'); params.push(Number(q.min_age));
  }
  if (q.max_age !== undefined) {
    if (!Number.isFinite(Number(q.max_age))) return bad('max_age must be a number (months).');
    where.push('c.age_months <= ?'); params.push(Number(q.max_age));
  }

  if (q.location) { where.push('s.city LIKE ?'); params.push(`%${q.location}%`); }
  if (q.shelter_id) {
    if (!Number.isInteger(Number(q.shelter_id))) return bad('shelter_id must be a number.');
    where.push('c.shelter_id = ?'); params.push(Number(q.shelter_id));
  }
  if (q.vaccinated === 'true') where.push('m.is_vaccinated = 1');
  if (q.neutered === 'true') where.push('m.is_neutered = 1');

  if (q.q) {
    where.push('(c.name LIKE ? OR c.breed LIKE ? OR c.color LIKE ? OR c.temperament LIKE ? OR c.description LIKE ?)');
    const like = `%${q.q}%`;
    params.push(like, like, like, like, like);
  }

  const limit = Math.min(Math.max(parseInt(q.limit, 10) || 12, 1), 50);
  const offset = Math.max(parseInt(q.offset, 10) || 0, 0);
  const orderBy = Object.hasOwn(SORTS, q.sort) ? SORTS[q.sort] : SORTS.newest;
  const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';

  const from = `FROM cats c JOIN shelters s ON s.shelter_id = c.shelter_id ${LATEST_MEDICAL} ${whereSql}`;
  const total = db.prepare(`SELECT COUNT(*) AS n ${from}`).get(...params).n;
  const rows = db
    .prepare(
      `SELECT c.*, s.name AS shelter_name, s.city AS shelter_city, m.is_vaccinated, m.is_neutered
       ${from} ORDER BY ${orderBy} LIMIT ? OFFSET ?`
    )
    .all(...params, limit, offset);

  res.json({ total, limit, offset, cats: rows.map(shape) });
});

// GET /api/cats/:id
router.get('/:id', (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) return res.status(400).json({ error: 'Cat id must be a number.' });

  const row = db
    .prepare(
      `SELECT c.*, s.name AS shelter_name, s.city AS shelter_city, m.is_vaccinated, m.is_neutered
       FROM cats c JOIN shelters s ON s.shelter_id = c.shelter_id ${LATEST_MEDICAL}
       WHERE c.cat_id = ?`
    )
    .get(id);
  if (!row) return res.status(404).json({ error: 'Cat not found.' });

  const shelter = db
    .prepare('SELECT shelter_id, name, address, city, facebook_url, email, contact_number FROM shelters WHERE shelter_id = ?')
    .get(row.shelter_id);
  const medical = db
    .prepare('SELECT record_id, is_vaccinated, is_neutered, treatment_notes, record_date FROM medical_records WHERE cat_id = ? ORDER BY record_date DESC, record_id DESC')
    .all(id)
    .map((r) => ({ ...r, is_vaccinated: !!r.is_vaccinated, is_neutered: !!r.is_neutered }));

  res.json({ ...shape(row), shelter, medical_records: medical });
});

module.exports = router;
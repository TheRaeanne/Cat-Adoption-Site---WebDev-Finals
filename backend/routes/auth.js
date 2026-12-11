const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const db = require('../db');

const router = express.Router();

// Pet history table. IF NOT EXISTS means nothing is wiped and no migration is needed.
db.exec(`
  CREATE TABLE IF NOT EXISTS pet_history (
    pet_id     INTEGER PRIMARY KEY,
    adopter_id INTEGER NOT NULL REFERENCES adopters(adopter_id),
    type       TEXT NOT NULL,
    age        TEXT,
    gender     TEXT,
    breed      TEXT,
    vaccinated TEXT,
    since      TEXT,
    status     TEXT,
    traits     TEXT,
    created_at TEXT
  );
  CREATE INDEX IF NOT EXISTS idx_pet_history_adopter ON pet_history(adopter_id);
`);

const PET_FIELDS = ['type', 'age', 'gender', 'breed', 'vaccinated', 'since', 'status', 'traits'];
const MAX_PETS = 50;
const nowManila = () => new Date().toLocaleString('sv-SE', { timeZone: 'Asia/Manila' });

const isEmail = (s) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s);
const clean = (v) => (typeof v === 'string' ? v.trim() : '');

function signToken(adopterId) {
  return jwt.sign({ id: adopterId }, process.env.JWT_SECRET, { expiresIn: '7d' });
}

function publicProfile(a) {
  return {
    adopter_id: a.adopter_id,
    full_name: a.full_name,
    email: a.email,
    contact_number: a.contact_number,
    address: a.address,
  };
}

// Checks the "Authorization: Bearer <token>" header
function requireAuth(req, res, next) {
  if (!process.env.JWT_SECRET) return res.status(500).json({ error: 'JWT_SECRET is not set on the server.' });
  const header = req.get('authorization') || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return res.status(401).json({ error: 'Please log in.' });
  try {
    req.adopterId = jwt.verify(token, process.env.JWT_SECRET).id;
    next();
  } catch {
    res.status(401).json({ error: 'Session expired or invalid. Please log in again.' });
  }
}

// POST /api/auth/register
router.post('/register', async (req, res) => {
  if (!process.env.JWT_SECRET) return res.status(500).json({ error: 'JWT_SECRET is not set on the server.' });
  const b = req.body || {};
  const full_name = clean(b.full_name);
  const email = clean(b.email).toLowerCase();
  const password = typeof b.password === 'string' ? b.password : '';
  const contact_number = clean(b.contact_number);
  const address = clean(b.address);

  const errors = {};
  if (!full_name) errors.full_name = 'Full name is required.';
  if (!isEmail(email)) errors.email = 'A valid email is required.';
  if (password.length < 8) errors.password = 'Password must be at least 8 characters.';
  if (Object.keys(errors).length) return res.status(400).json({ error: 'Validation failed', details: errors });

  const existing = db.prepare('SELECT * FROM adopters WHERE email = ?').get(email);
  if (existing && existing.password_hash) {
    return res.status(409).json({ error: 'An account with this email already exists.' });
  }

  const hash = await bcrypt.hash(password, 10);
  let adopterId;

  if (existing) {
    // The person applied before as a guest: attach a password to that record
    adopterId = existing.adopter_id;
    db.prepare(
      `UPDATE adopters SET full_name = ?, password_hash = ?,
         contact_number = COALESCE(NULLIF(?, ''), contact_number),
         address = COALESCE(NULLIF(?, ''), address)
       WHERE adopter_id = ?`
    ).run(full_name, hash, contact_number, address, adopterId);
  } else {
    adopterId = db
      .prepare('INSERT INTO adopters (full_name, email, contact_number, address, password_hash) VALUES (?, ?, ?, ?, ?)')
      .run(full_name, email, contact_number || null, address || null, hash).lastInsertRowid;
  }

  const adopter = db.prepare('SELECT * FROM adopters WHERE adopter_id = ?').get(adopterId);
  res.status(201).json({ message: 'Account created.', token: signToken(adopterId), adopter: publicProfile(adopter) });
});

// POST /api/auth/login
router.post('/login', async (req, res) => {
  if (!process.env.JWT_SECRET) return res.status(500).json({ error: 'JWT_SECRET is not set on the server.' });
  const email = clean(req.body && req.body.email).toLowerCase();
  const password = typeof (req.body && req.body.password) === 'string' ? req.body.password : '';
  if (!email || !password) return res.status(400).json({ error: 'Email and password are required.' });

  const adopter = db.prepare('SELECT * FROM adopters WHERE email = ?').get(email);
  // Same message for every failure, so the response doesn't reveal which emails exist
  const ok = adopter && adopter.password_hash && (await bcrypt.compare(password, adopter.password_hash));
  if (!ok) return res.status(401).json({ error: 'Invalid email or password.' });

  res.json({ message: 'Logged in.', token: signToken(adopter.adopter_id), adopter: publicProfile(adopter) });
});

// GET /api/auth/me  (profile + the person's applications, for the User Profile page)
router.get('/me', requireAuth, (req, res) => {
  const adopter = db.prepare('SELECT * FROM adopters WHERE adopter_id = ?').get(req.adopterId);
  if (!adopter) return res.status(401).json({ error: 'Account no longer exists.' });

  const applications = db
    .prepare(
      `SELECT a.application_id, a.cat_id, c.name AS cat_name, c.photo_url,
              s.name AS shelter_name, a.current_status, a.submitted_at,
              (SELECT remarks FROM application_status_log
               WHERE application_id = a.application_id ORDER BY log_id DESC LIMIT 1) AS latest_remarks
       FROM adoption_applications a
       JOIN cats c ON c.cat_id = a.cat_id
       JOIN shelters s ON s.shelter_id = c.shelter_id
       WHERE a.adopter_id = ?
       ORDER BY a.application_id DESC`
    )
    .all(req.adopterId);

  const pets = db
    .prepare(`SELECT pet_id, ${PET_FIELDS.join(', ')} FROM pet_history WHERE adopter_id = ? ORDER BY pet_id`)
    .all(req.adopterId);

  res.json({ ...publicProfile(adopter), applications, pets });
});

// PATCH /api/auth/me  (edit name, contact number, address)
router.patch('/me', requireAuth, (req, res) => {
  const b = req.body || {};
  const current = db.prepare('SELECT * FROM adopters WHERE adopter_id = ?').get(req.adopterId);
  if (!current) return res.status(401).json({ error: 'Account no longer exists.' });

  const full_name = clean(b.full_name) || current.full_name;
  const contact_number = b.contact_number !== undefined ? clean(b.contact_number) : current.contact_number;
  const address = b.address !== undefined ? clean(b.address) : current.address;

  db.prepare('UPDATE adopters SET full_name = ?, contact_number = ?, address = ? WHERE adopter_id = ?')
    .run(full_name, contact_number, address, req.adopterId);
  res.json({ message: 'Profile updated.', adopter: publicProfile({ ...current, full_name, contact_number, address }) });
});

// POST /api/auth/me/pets  (add one pet to the logged-in person's pet history)
router.post('/me/pets', requireAuth, (req, res) => {
  const b = req.body || {};
  const text = (v) => (typeof v === 'number' ? String(v) : clean(v));
  const pet = {};
  for (const f of PET_FIELDS) pet[f] = text(b[f]).slice(0, f === 'traits' ? 300 : 100);

  if (!pet.type) {
    return res.status(400).json({ error: 'Validation failed', details: { type: 'Type of pet is required.' } });
  }

  const count = db.prepare('SELECT COUNT(*) AS n FROM pet_history WHERE adopter_id = ?').get(req.adopterId).n;
  if (count >= MAX_PETS) return res.status(400).json({ error: `You can save up to ${MAX_PETS} pets.` });

  const id = db
    .prepare(
      `INSERT INTO pet_history (adopter_id, ${PET_FIELDS.join(', ')}, created_at)
       VALUES (?, ${PET_FIELDS.map(() => '?').join(', ')}, ?)`
    )
    .run(req.adopterId, ...PET_FIELDS.map((f) => pet[f]), nowManila()).lastInsertRowid;

  res.status(201).json({ message: 'Pet saved.', pet: { pet_id: Number(id), ...pet } });
});

// DELETE /api/auth/me/pets/:id  (only your own pets)
router.delete('/me/pets/:id', requireAuth, (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) return res.status(400).json({ error: 'Pet id must be a number.' });

  const info = db.prepare('DELETE FROM pet_history WHERE pet_id = ? AND adopter_id = ?').run(id, req.adopterId);
  if (!info.changes) return res.status(404).json({ error: 'Pet not found.' });

  res.json({ message: 'Pet removed.', pet_id: id });
});

module.exports = router;
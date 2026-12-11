const express = require('express');
const db = require('../db');
const { sendMail } = require('../mailer');

const router = express.Router();

const isEmail = (s) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s);
const clean = (v) => (typeof v === 'string' ? v.trim() : '');
const nowManila = () => new Date().toLocaleString('sv-SE', { timeZone: 'Asia/Manila' });

// Simple spam guard: at most 5 messages per IP every 10 minutes (kept in memory)
const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 5;
const hits = new Map();
function tooMany(ip) {
  const now = Date.now();
  const recent = (hits.get(ip) || []).filter((t) => now - t < WINDOW_MS);
  if (recent.length >= MAX_PER_WINDOW) { hits.set(ip, recent); return true; }
  recent.push(now);
  hits.set(ip, recent);
  return false;
}

// POST /api/contact  { name (or full_name), email, subject, message }
router.post('/', async (req, res) => {
  const b = req.body || {};
  const name = clean(b.name) || clean(b.full_name);
  const email = clean(b.email).toLowerCase();
  const subject = clean(b.subject).replace(/\s+/g, ' ');
  const message = clean(b.message);

  const errors = {};
  if (!name) errors.name = 'Full name is required.';
  else if (name.length > 100) errors.name = 'Name is too long.';
  if (!isEmail(email) || email.length > 254) errors.email = 'A valid email is required.';
  if (subject.length > 200) errors.subject = 'Subject is too long.';
  if (!message) errors.message = 'Message is required.';
  else if (message.length > 5000) errors.message = 'Message is too long (5000 characters max).';
  if (Object.keys(errors).length) return res.status(400).json({ error: 'Validation failed', details: errors });

  if (tooMany(req.ip)) {
    return res.status(429).json({ error: 'Too many messages. Please try again in a few minutes.' });
  }

  // 1. Save first, so the message is never lost if email fails
  const id = db
    .prepare('INSERT INTO contact_messages (name, email, subject, message, created_at, email_sent) VALUES (?, ?, ?, ?, ?, 0)')
    .run(name, email, subject || null, message, nowManila()).lastInsertRowid;

  // 2. Forward it to the team inbox. A failed email must not undo the save.
  try {
    const result = await sendMail({
      to: process.env.CONTACT_TO || process.env.EMAIL_USER || 'pawsitivelyyoursph@gmail.com',
      subject: `[Contact form] ${subject || 'New message'}`,
      text: `From: ${name} <${email}>\nSubject: ${subject || '(none)'}\n\n${message}`,
      replyTo: email,
    });
    if (result.sent) db.prepare('UPDATE contact_messages SET email_sent = 1 WHERE message_id = ?').run(id);
  } catch (err) {
    console.error('Contact email failed:', err.message);
  }

  res.status(201).json({ message: 'Message received.', message_id: id });
});

module.exports = router;
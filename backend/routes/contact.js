const express = require('express');
const db = require('../db');
const { sendMail } = require('../mailer');

const router = express.Router();

const isEmail = (s) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s);
const clean = (v) => (typeof v === 'string' ? v.trim() : '');
const nowManila = () => new Date().toLocaleString('sv-SE', { timeZone: 'Asia/Manila' });

// Simple spam brake: max 5 messages per IP every 15 minutes (kept in memory)
const hits = new Map();
function rateLimited(ip) {
  const now = Date.now();
  const recent = (hits.get(ip) || []).filter((t) => now - t < 15 * 60 * 1000);
  if (recent.length >= 5) return true;
  recent.push(now);
  hits.set(ip, recent);
  return false;
}

// POST /api/contact
router.post('/', async (req, res) => {
  if (rateLimited(req.ip)) {
    return res.status(429).json({ error: 'Too many messages. Please try again later.' });
  }

  const b = req.body || {};
  const name = clean(b.name);
  const email = clean(b.email).toLowerCase();
  const subject = clean(b.subject).replace(/[\r\n]+/g, ' ');
  const message = clean(b.message);

  const errors = {};
  if (!name) errors.name = 'Name is required.';
  else if (name.length > 100) errors.name = 'Name is too long (max 100 characters).';
  if (!isEmail(email)) errors.email = 'A valid email is required.';
  if (subject.length > 150) errors.subject = 'Subject is too long (max 150 characters).';
  if (!message) errors.message = 'Message is required.';
  else if (message.length > 2000) errors.message = 'Message is too long (max 2000 characters).';
  if (Object.keys(errors).length) {
    return res.status(400).json({ error: 'Validation failed', details: errors });
  }

  // 1. Save first, so the message is never lost
  const id = db
    .prepare('INSERT INTO contact_messages (name, email, subject, message, created_at) VALUES (?, ?, ?, ?, ?)')
    .run(name, email, subject || null, message, nowManila()).lastInsertRowid;

  // 2. Email the developers (a failed email must not undo the save)
  const to = process.env.CONTACT_TO || process.env.EMAIL_USER;
  let emailSent = false;
  if (to) {
    try {
      await sendMail({
        to,
        replyTo: email,
        subject: `[Pawsitively Yours] ${subject || 'New contact message'}`,
        text: `New message from the Contact Devs page.\n\nFrom: ${name} <${email}>\nSubject: ${subject || '(none)'}\n\n${message}`,
      });
      emailSent = true;
      db.prepare('UPDATE contact_messages SET email_sent = 1 WHERE message_id = ?').run(id);
    } catch (err) {
      console.error('Contact email failed:', err.message);
    }
  }

  res.status(201).json({ message: 'Thanks! Your message was sent.', message_id: id, email_sent: emailSent });
});

// GET /api/contact  (developers only, needs the shelter key; handy for demos)
router.get('/', (req, res) => {
  if (!process.env.SHELTER_KEY || req.get('x-shelter-key') !== process.env.SHELTER_KEY) {
    return res.status(401).json({ error: 'Invalid or missing key.' });
  }
  const messages = db.prepare('SELECT * FROM contact_messages ORDER BY message_id DESC').all();
  res.json({ total: messages.length, messages });
});

module.exports = router;
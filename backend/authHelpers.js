// Small shared helpers for checking who is calling the API.
const crypto = require('crypto');
const jwt = require('jsonwebtoken');

// Returns the logged-in adopter's id from "Authorization: Bearer <token>", or null.
// Never throws and never rejects the request: callers decide what to do with null.
function adopterIdFromRequest(req) {
  const secret = process.env.JWT_SECRET;
  const header = req.get('authorization') || '';
  if (!secret || !header.startsWith('Bearer ')) return null;
  try {
    const id = jwt.verify(header.slice(7), secret).id;
    return Number.isInteger(id) ? id : null;
  } catch {
    return null;
  }
}

// True when the request carries the correct "x-shelter-key" header.
function hasShelterKey(req) {
  const key = process.env.SHELTER_KEY;
  const given = req.get('x-shelter-key');
  if (!key || !given) return false;
  const a = Buffer.from(given);
  const b = Buffer.from(key);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

// Express middleware: only the shelter/admin side may continue.
function requireShelterKey(req, res, next) {
  if (!process.env.SHELTER_KEY) return res.status(500).json({ error: 'SHELTER_KEY is not set on the server.' });
  if (!hasShelterKey(req)) return res.status(401).json({ error: 'Invalid or missing shelter key.' });
  next();
}

module.exports = { adopterIdFromRequest, hasShelterKey, requireShelterKey };
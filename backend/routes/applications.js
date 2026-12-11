const express = require('express');
const db = require('../db');
const { sendMail } = require('../mailer');
const { adopterIdFromRequest, hasShelterKey, requireShelterKey } = require('../authHelpers');

const router = express.Router();

const isEmail = (s) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s);
const clean = (v) => (typeof v === 'string' ? v.trim() : '');

// "2026-12-06 14:30:00" in Philippine time
const nowManila = () => new Date().toLocaleString('sv-SE', { timeZone: 'Asia/Manila' });

// POST /api/applications
router.post('/', async (req, res) => {
  const b = req.body || {};
  const loggedInId = adopterIdFromRequest(req); // only set when a valid login token was sent
  const data = {
    cat_id: Number(b.cat_id),
    full_name: clean(b.full_name),
    email: clean(b.email).toLowerCase(),
    contact_number: clean(b.contact_number),
    address: clean(b.address),
    housing_type: clean(b.housing_type),    // optional
    pet_experience: clean(b.pet_experience), // optional
    reason: clean(b.reason),                 // optional
  };

  // Extra form answers (age, birthday, second phone, social links..) kept as JSON
  const extra = {};
  if (b.details && typeof b.details === 'object' && !Array.isArray(b.details)) {
    for (const [k, v] of Object.entries(b.details)) {
      if (typeof v === 'string' || typeof v === 'number' || Array.isArray(v)) {
        extra[String(k).slice(0, 60)] = v;
      }
    }
  }
  const extraJson = Object.keys(extra).length ? JSON.stringify(extra) : null;

  // 1. Validate
  const errors = {};
  if (!Number.isInteger(data.cat_id) || data.cat_id < 1) errors.cat_id = 'A valid cat is required.';
  if (!data.full_name) errors.full_name = 'Full name is required.';
  if (!isEmail(data.email)) errors.email = 'A valid email is required.';
  if (!data.contact_number) errors.contact_number = 'Contact number is required.';
  if (!data.address) errors.address = 'Address is required.';
  if (extraJson && extraJson.length > 5000) errors.details = 'Form answers are too long.';
  if (Object.keys(errors).length) {
    return res.status(400).json({ error: 'Validation failed', details: errors });
  }

  // 2. Check the cat exists and can still be adopted
  const cat = db
    .prepare(
      `SELECT c.cat_id, c.name, c.status, s.name AS shelter_name, s.email AS shelter_email
       FROM cats c JOIN shelters s ON s.shelter_id = c.shelter_id
       WHERE c.cat_id = ?`
    )
    .get(data.cat_id);
  if (!cat) return res.status(404).json({ error: 'Cat not found.' });
  if (cat.status === 'adopted') {
    return res.status(409).json({ error: `${cat.name} has already been adopted.` });
  }

  // 3. Save everything in one transaction (all or nothing)
  const now = nowManila();
  let applicationId;
  try {
    const save = db.transaction(() => {
      const adopter = db.prepare('SELECT adopter_id, password_hash FROM adopters WHERE email = ?').get(data.email);
      let adopterId;
      if (adopter) {
        adopterId = adopter.adopter_id;
        // Only refresh the saved profile for guest records, or when the owner is logged in.
        // Otherwise anyone who knows a registered email could overwrite that person's details.
        if (!adopter.password_hash || adopter.adopter_id === loggedInId) {
          db.prepare(
            'UPDATE adopters SET full_name = ?, contact_number = ?, address = ? WHERE adopter_id = ?'
          ).run(data.full_name, data.contact_number, data.address, adopterId);
        }
      } else {
        adopterId = db
          .prepare('INSERT INTO adopters (full_name, email, contact_number, address) VALUES (?, ?, ?, ?)')
          .run(data.full_name, data.email, data.contact_number, data.address).lastInsertRowid;
      }

      const dup = db
        .prepare(
          `SELECT application_id FROM adoption_applications
           WHERE adopter_id = ? AND cat_id = ?
           AND current_status IN ('submitted', 'under review', 'approved')`
        )
        .get(adopterId, data.cat_id);
      if (dup) {
        const err = new Error('duplicate');
        err.code = 'DUPLICATE';
        throw err;
      }

      const appId = db
        .prepare(
          `INSERT INTO adoption_applications
           (cat_id, adopter_id, housing_type, pet_experience, reason, current_status, submitted_at, form_details)
           VALUES (?, ?, ?, ?, ?, 'submitted', ?, ?)`
        )
        .run(
          data.cat_id, adopterId,
          data.housing_type || null, data.pet_experience || null, data.reason || null,
          now.slice(0, 10), extraJson
        ).lastInsertRowid;

      db.prepare(
        `INSERT INTO application_status_log (application_id, status, remarks, changed_at)
         VALUES (?, 'submitted', 'Application received.', ?)`
      ).run(appId, now);

      return appId;
    });
    applicationId = save();
  } catch (err) {
    if (err.code === 'DUPLICATE') {
      return res.status(409).json({ error: `You already have an active application for ${cat.name}.` });
    }
    console.error(err);
    return res.status(500).json({ error: 'Something went wrong saving your application.' });
  }

  // 4. Send emails. A failed email must not undo a saved application.
  const extraLines = Object.entries(extra)
    .map(([k, v]) => `${k}: ${Array.isArray(v) ? v.filter(Boolean).join(', ') : v}`)
    .filter((line) => !line.endsWith(': '))
    .join('\n');

  const emails = [
    {
      to: data.email,
      type: 'application_received',
      subject: `We received your application for ${cat.name}`,
      text:
        `Hi ${data.full_name},\n\nThank you for applying to adopt ${cat.name} from ${cat.shelter_name}. ` +
        `The shelter will review your application and contact you. You will get an email whenever its status changes.\n\n` +
        `Pawsitively Yours`,
    },
    {
      to: cat.shelter_email,
      type: 'new_application',
      subject: `New adoption application for ${cat.name}`,
      text:
        `A new adoption application was submitted for ${cat.name}.\n\n` +
        `Applicant: ${data.full_name}\nEmail: ${data.email}\nContact: ${data.contact_number}\n` +
        `Address: ${data.address}\n` +
        (data.housing_type ? `Housing: ${data.housing_type}\n` : '') +
        (data.pet_experience ? `Pet experience: ${data.pet_experience}\n` : '') +
        (data.reason ? `Reason: ${data.reason}\n` : '') +
        (extraLines ? `\nMore details:\n${extraLines}\n` : '') +
        `\nPawsitively Yours`,
    },
  ];

  const logEmail = db.prepare(
    `INSERT INTO email_notifications (application_id, recipient_email, type, subject, sent_at)
     VALUES (?, ?, ?, ?, ?)`
  );
  for (const mail of emails) {
    try {
      await sendMail(mail);
      logEmail.run(applicationId, mail.to, mail.type, mail.subject, nowManila());
    } catch (err) {
      console.error(`Email to ${mail.to} failed:`, err.message);
    }
  }

  res.status(201).json({
    message: 'Application submitted.',
    application_id: applicationId,
    cat: cat.name,
    shelter: cat.shelter_name,
    status: 'submitted',
  });
});

// GET /api/applications/:id
// Private: only the applicant (logged in) or the shelter (x-shelter-key) may read it.
router.get('/:id', (req, res) => {
  const viewerId = adopterIdFromRequest(req);
  const isShelter = hasShelterKey(req);
  if (!viewerId && !isShelter) return res.status(401).json({ error: 'Please log in to view this application.' });

  const app = db
    .prepare(
      `SELECT a.*, c.name AS cat_name, c.status AS cat_status, ad.full_name, ad.email
       FROM adoption_applications a
       JOIN cats c ON c.cat_id = a.cat_id
       JOIN adopters ad ON ad.adopter_id = a.adopter_id
       WHERE a.application_id = ?`
    )
    .get(req.params.id);
  // Someone else's application looks the same as one that doesn't exist
  if (!app || (!isShelter && app.adopter_id !== viewerId)) {
    return res.status(404).json({ error: 'Application not found.' });
  }

  const history = db
    .prepare('SELECT status, remarks, changed_at FROM application_status_log WHERE application_id = ? ORDER BY log_id')
    .all(req.params.id);
  res.json({ ...app, history });
});

// ---- Shelter side: change an application's status ----
const VALID_STATUSES = ['under review', 'approved', 'rejected'];

// Which status changes are allowed
const ALLOWED_NEXT = {
  'submitted': ['under review', 'rejected'],
  'under review': ['approved', 'rejected'],
  'approved': [],
  'rejected': [],
};

const DEFAULT_REMARKS = {
  'under review': 'Shelter is reviewing the application.',
  'approved': 'Cleared for adoption.',
  'rejected': 'Application was not approved.',
};

// PATCH /api/applications/:id/status
router.patch('/:id/status', requireShelterKey, async (req, res) => {
  const id = Number(req.params.id);
  const status = clean(req.body && req.body.status).toLowerCase();
  const remarks = clean(req.body && req.body.remarks) || DEFAULT_REMARKS[status];

  if (!VALID_STATUSES.includes(status)) {
    return res.status(400).json({ error: `Status must be one of: ${VALID_STATUSES.join(', ')}.` });
  }

  const app = db
    .prepare(
      `SELECT a.application_id, a.cat_id, a.current_status,
              c.name AS cat_name, ad.full_name, ad.email
       FROM adoption_applications a
       JOIN cats c ON c.cat_id = a.cat_id
       JOIN adopters ad ON ad.adopter_id = a.adopter_id
       WHERE a.application_id = ?`
    )
    .get(id);
  if (!app) return res.status(404).json({ error: 'Application not found.' });

  if (!ALLOWED_NEXT[app.current_status].includes(status)) {
    return res.status(409).json({
      error: `Cannot change an application from "${app.current_status}" to "${status}".`,
    });
  }

  const now = nowManila();
  db.transaction(() => {
    db.prepare('UPDATE adoption_applications SET current_status = ? WHERE application_id = ?').run(status, id);
    db.prepare(
      'INSERT INTO application_status_log (application_id, status, remarks, changed_at) VALUES (?, ?, ?, ?)'
    ).run(id, status, remarks, now);

    // Keep the cat's status in sync
    if (status === 'under review') {
      db.prepare("UPDATE cats SET status = 'pending' WHERE cat_id = ? AND status = 'available'").run(app.cat_id);
    } else if (status === 'approved') {
      db.prepare("UPDATE cats SET status = 'adopted' WHERE cat_id = ?").run(app.cat_id);
    } else if (status === 'rejected') {
      // Back to available only if no other application is still active for this cat
      const stillActive = db
        .prepare(
          `SELECT 1 FROM adoption_applications
           WHERE cat_id = ? AND application_id != ?
           AND current_status IN ('under review', 'approved')`
        )
        .get(app.cat_id, id);
      if (!stillActive) {
        db.prepare("UPDATE cats SET status = 'available' WHERE cat_id = ? AND status = 'pending'").run(app.cat_id);
      }
    }
  })();

  // Email the adopter (a failed email must not undo the update)
  const subject = `Update on your application for ${app.cat_name}: ${status}`;
  const text =
    `Hi ${app.full_name},\n\nYour application for ${app.cat_name} is now: ${status}.\n\n` +
    `Shelter remarks: ${remarks}\n\nPawsitively Yours`;
  try {
    await sendMail({ to: app.email, subject, text });
    db.prepare(
      `INSERT INTO email_notifications (application_id, recipient_email, type, subject, sent_at)
       VALUES (?, ?, 'status_update', ?, ?)`
    ).run(id, app.email, subject, nowManila());
  } catch (err) {
    console.error(`Status email to ${app.email} failed:`, err.message);
  }

  res.json({ message: 'Status updated.', application_id: id, status, remarks });
});

module.exports = router;
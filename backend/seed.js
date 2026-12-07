const fs = require('fs');
const path = require('path');
const { parse } = require('csv-parse/sync');
const db = require('./db');

const pad = (n) => String(n).padStart(2, '0');

function readCsv(name) {
  const text = fs.readFileSync(path.join(__dirname, 'data', `${name}.csv`), 'utf8');
  return parse(text, { columns: true, skip_empty_lines: true, trim: true, bom: true });
}

const toBool = (v) => (String(v).trim().toUpperCase() === 'TRUE' ? 1 : 0);

// "9/2/2026" -> "2026-09-02"
function toDate(v) {
  const m = String(v).trim().match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  return m ? `${m[3]}-${pad(m[1])}-${pad(m[2])}` : String(v).trim();
}

// "2026-09-03 9:00:00" -> "2026-09-03 09:00:00" (also handles "9/3/2026 9:00")
function toDateTime(v) {
  v = String(v).trim();
  let m = v.match(/^(\d{4}-\d{2}-\d{2})[ T](\d{1,2}):(\d{2})(?::(\d{2}))?$/);
  if (m) return `${m[1]} ${pad(m[2])}:${m[3]}:${m[4] || '00'}`;
  m = v.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})[ ](\d{1,2}):(\d{2})(?::(\d{2}))?$/);
  if (m) return `${m[3]}-${pad(m[1])}-${pad(m[2])} ${pad(m[4])}:${m[5]}:${m[6] || '00'}`;
  return v;
}

function insertAll(table, columns, rows, transform = (r) => r) {
  const stmt = db.prepare(
    `INSERT INTO ${table} (${columns.join(', ')}) VALUES (${columns.map((c) => '@' + c).join(', ')})`
  );
  const run = db.transaction((list) => {
    for (const row of list) {
      const t = transform({ ...row });
      const obj = {};
      for (const c of columns) obj[c] = t[c];
      stmt.run(obj);
    }
  });
  run(rows);
  console.log(`${table}: ${rows.length} rows`);
}

// 1. Build the tables
db.exec(fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8'));

// 2. Load data (parents before children, so foreign keys are satisfied)
insertAll('shelters',
  ['shelter_id', 'name', 'address', 'city', 'facebook_url', 'email', 'contact_number'],
  readCsv('shelters'));

insertAll('cats',
  ['cat_id', 'shelter_id', 'name', 'age_months', 'sex', 'breed', 'color',
   'temperament', 'description', 'photo_url', 'status'],
  readCsv('cats'),
  (r) => ({ ...r, photo_url: `/images/cats/${r.cat_id}.png` }));

insertAll('medical_records',
  ['record_id', 'cat_id', 'is_vaccinated', 'is_neutered', 'treatment_notes', 'record_date'],
  readCsv('medical_records'),
  (r) => ({ ...r, is_vaccinated: toBool(r.is_vaccinated), is_neutered: toBool(r.is_neutered), record_date: toDate(r.record_date) }));

insertAll('adopters',
  ['adopter_id', 'full_name', 'email', 'contact_number', 'address'],
  readCsv('adopters'));

insertAll('adoption_applications',
  ['application_id', 'cat_id', 'adopter_id', 'housing_type', 'pet_experience',
   'reason', 'current_status', 'submitted_at'],
  readCsv('adoption_applications'),
  (r) => ({ ...r, submitted_at: toDate(r.submitted_at) }));

insertAll('application_status_log',
  ['log_id', 'application_id', 'status', 'remarks', 'changed_at'],
  readCsv('application_status_log'),
  (r) => ({ ...r, changed_at: toDateTime(r.changed_at) }));

insertAll('email_notifications',
  ['notification_id', 'application_id', 'recipient_email', 'type', 'subject', 'sent_at'],
  readCsv('email_notifications'),
  (r) => ({ ...r, sent_at: toDateTime(r.sent_at) }));

insertAll('faqs', ['faq_id', 'question', 'answer', 'category'], readCsv('faqs'));

console.log('Done! Database seeded.');
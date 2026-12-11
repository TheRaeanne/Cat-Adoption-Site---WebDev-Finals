// Removes TEST data from pawsitively.db without re-seeding (re-seeding would delete every account).
// Run from the backend folder:
//   node cleanup.js list                       show applications, accounts, counts
//   node cleanup.js apps 23 24                 delete those applications (and reset their cats)
//   node cleanup.js users a@x.com b@y.com      delete those accounts, their pets and applications
//   node cleanup.js contact                    delete ALL contact form messages
// Every delete makes a backup copy of the database first.
const fs = require('fs');
const path = require('path');
const db = require('./db');

const [cmd, ...args] = process.argv.slice(2);

function backup() {
  const name = `pawsitively-backup-${new Date().toISOString().replace(/[:.]/g, '-')}.db`;
  fs.copyFileSync(path.join(__dirname, 'pawsitively.db'), path.join(__dirname, name));
  console.log(`Backup saved: ${name}  (delete it when you're happy, and don't commit it)`);
}

const hasTable = (t) => !!db.prepare("SELECT 1 FROM sqlite_master WHERE type = 'table' AND name = ?").get(t);

function applicationsToDelete(ids) {
  const touchedCats = new Set();
  const find = db.prepare('SELECT application_id, cat_id FROM adoption_applications WHERE application_id = ?');
  let removed = 0;
  for (const id of ids) {
    const a = find.get(id);
    if (!a) { console.log(`  Application ${id}: not found, skipped`); continue; }
    db.prepare('DELETE FROM email_notifications WHERE application_id = ?').run(id);
    db.prepare('DELETE FROM application_status_log WHERE application_id = ?').run(id);
    db.prepare('DELETE FROM adoption_applications WHERE application_id = ?').run(id);
    touchedCats.add(a.cat_id);
    removed++;
    console.log(`  Application ${id}: deleted`);
  }

  // Put each affected cat back to the status its remaining applications imply
  const has = db.prepare('SELECT 1 FROM adoption_applications WHERE cat_id = ? AND current_status = ?');
  for (const catId of touchedCats) {
    const cat = db.prepare('SELECT name, status FROM cats WHERE cat_id = ?').get(catId);
    const next = has.get(catId, 'approved') ? 'adopted' : has.get(catId, 'under review') ? 'pending' : 'available';
    if (cat.status !== next) {
      db.prepare('UPDATE cats SET status = ? WHERE cat_id = ?').run(next, catId);
      console.log(`  Cat ${cat.name} (id ${catId}): ${cat.status} -> ${next}`);
    }
  }
  return removed;
}

if (cmd === 'list') {
  console.log('\nAPPLICATIONS');
  console.table(db.prepare(
    `SELECT a.application_id AS id, ad.email, c.name AS cat, a.current_status AS status, a.submitted_at
     FROM adoption_applications a JOIN adopters ad ON ad.adopter_id = a.adopter_id JOIN cats c ON c.cat_id = a.cat_id
     ORDER BY a.application_id`).all());
  console.log('ACCOUNTS (has_password = registered account; no = guest/seed record)');
  console.table(db.prepare(
    `SELECT adopter_id AS id, full_name, email, password_hash IS NOT NULL AS has_password,
            (SELECT COUNT(*) FROM adoption_applications WHERE adopter_id = adopters.adopter_id) AS applications
     FROM adopters ORDER BY adopter_id`).all());
  console.log('Contact messages:', db.prepare('SELECT COUNT(*) AS n FROM contact_messages').get().n);
  if (hasTable('pet_history')) console.log('Saved pets:', db.prepare('SELECT COUNT(*) AS n FROM pet_history').get().n);

} else if (cmd === 'apps' && args.length) {
  const ids = args.map(Number);
  if (ids.some((n) => !Number.isInteger(n))) { console.log('Application ids must be numbers.'); process.exit(1); }
  backup();
  db.transaction(() => console.log(`Deleted ${applicationsToDelete(ids)} application(s).`))();

} else if (cmd === 'users' && args.length) {
  backup();
  db.transaction(() => {
    for (const raw of args) {
      const email = raw.trim().toLowerCase();
      const ad = db.prepare('SELECT adopter_id FROM adopters WHERE email = ?').get(email);
      if (!ad) { console.log(`Account ${email}: not found, skipped`); continue; }
      console.log(`Account ${email}:`);
      const ids = db.prepare('SELECT application_id FROM adoption_applications WHERE adopter_id = ?').all(ad.adopter_id).map((r) => r.application_id);
      applicationsToDelete(ids);
      if (hasTable('pet_history')) db.prepare('DELETE FROM pet_history WHERE adopter_id = ?').run(ad.adopter_id);
      db.prepare('DELETE FROM adopters WHERE adopter_id = ?').run(ad.adopter_id);
      console.log('  account deleted');
    }
  })();

} else if (cmd === 'contact') {
  backup();
  const n = db.prepare('DELETE FROM contact_messages').run().changes;
  console.log(`Deleted ${n} contact message(s).`);

} else {
  console.log('Usage:\n  node cleanup.js list\n  node cleanup.js apps <id> [id...]\n  node cleanup.js users <email> [email...]\n  node cleanup.js contact');
}
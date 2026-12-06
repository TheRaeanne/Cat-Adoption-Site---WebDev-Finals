const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });
const nodemailer = require('nodemailer');

const live = process.env.EMAIL_USER && process.env.EMAIL_PASS;

const transporter = live
  ? nodemailer.createTransport({
      service: 'gmail',
      auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS },
    })
  : null;

// If EMAIL_OVERRIDE is set, every email goes there instead of the real recipient.
// This protects the real shelters from test emails while we develop.
async function sendMail({ to, subject, text }) {
  const actualTo = process.env.EMAIL_OVERRIDE || to;

  if (!transporter) {
    console.log(`[EMAIL DRY RUN] to: ${actualTo} | subject: ${subject}`);
    return { sent: false, dryRun: true };
  }

  await transporter.sendMail({
    from: `"Pawsitively Yours" <${process.env.EMAIL_USER}>`,
    to: actualTo,
    subject,
    text,
  });
  return { sent: true, dryRun: false };
}

module.exports = { sendMail };
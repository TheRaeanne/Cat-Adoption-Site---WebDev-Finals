PRAGMA foreign_keys = OFF;
DROP TABLE IF EXISTS email_notifications;
DROP TABLE IF EXISTS application_status_log;
DROP TABLE IF EXISTS adoption_applications;
DROP TABLE IF EXISTS adopters;
DROP TABLE IF EXISTS medical_records;
DROP TABLE IF EXISTS cats;
DROP TABLE IF EXISTS shelters;
DROP TABLE IF EXISTS faqs;
DROP TABLE IF EXISTS contact_messages;
PRAGMA foreign_keys = ON;

CREATE TABLE shelters (
  shelter_id     INTEGER PRIMARY KEY,
  name           TEXT NOT NULL,
  address        TEXT,
  city           TEXT NOT NULL,
  facebook_url   TEXT,
  email          TEXT NOT NULL,
  contact_number TEXT
);

CREATE TABLE cats (
  cat_id       INTEGER PRIMARY KEY,
  shelter_id   INTEGER NOT NULL REFERENCES shelters(shelter_id),
  name         TEXT NOT NULL,
  age_months   INTEGER,
  sex          TEXT CHECK (sex IN ('Male', 'Female')),
  breed        TEXT,
  color        TEXT,
  temperament  TEXT,
  description  TEXT,
  photo_url    TEXT,
  status       TEXT NOT NULL DEFAULT 'available'
               CHECK (status IN ('available', 'pending', 'adopted'))
);

CREATE TABLE medical_records (
  record_id       INTEGER PRIMARY KEY,
  cat_id          INTEGER NOT NULL REFERENCES cats(cat_id),
  is_vaccinated   INTEGER NOT NULL DEFAULT 0,
  is_neutered     INTEGER NOT NULL DEFAULT 0,
  treatment_notes TEXT,
  record_date     TEXT
);

CREATE TABLE adopters (
  adopter_id     INTEGER PRIMARY KEY,
  full_name      TEXT NOT NULL,
  email          TEXT NOT NULL UNIQUE,
  contact_number TEXT,
  address        TEXT,
  password_hash  TEXT
);

CREATE TABLE adoption_applications (
  application_id INTEGER PRIMARY KEY,
  cat_id         INTEGER NOT NULL REFERENCES cats(cat_id),
  adopter_id     INTEGER NOT NULL REFERENCES adopters(adopter_id),
  housing_type   TEXT,
  pet_experience TEXT,
  reason         TEXT,
  current_status TEXT NOT NULL DEFAULT 'submitted'
                 CHECK (current_status IN ('submitted', 'under review', 'approved', 'rejected')),
  submitted_at   TEXT,
  form_details   TEXT
);

CREATE TABLE application_status_log (
  log_id         INTEGER PRIMARY KEY,
  application_id INTEGER NOT NULL REFERENCES adoption_applications(application_id),
  status         TEXT NOT NULL,
  remarks        TEXT,
  changed_at     TEXT
);

CREATE TABLE email_notifications (
  notification_id INTEGER PRIMARY KEY,
  application_id  INTEGER NOT NULL REFERENCES adoption_applications(application_id),
  recipient_email TEXT NOT NULL,
  type            TEXT NOT NULL,
  subject         TEXT,
  sent_at         TEXT
);

CREATE TABLE faqs (
  faq_id   INTEGER PRIMARY KEY,
  question TEXT NOT NULL,
  answer   TEXT NOT NULL,
  category TEXT
);

CREATE TABLE contact_messages (
  message_id INTEGER PRIMARY KEY,
  name       TEXT NOT NULL,
  email      TEXT NOT NULL,
  subject    TEXT,
  message    TEXT NOT NULL,
  created_at TEXT NOT NULL,
  email_sent INTEGER NOT NULL DEFAULT 0
);

CREATE INDEX idx_cats_shelter ON cats(shelter_id);
CREATE INDEX idx_cats_status ON cats(status);
CREATE INDEX idx_medical_cat ON medical_records(cat_id);
CREATE INDEX idx_apps_cat ON adoption_applications(cat_id);
CREATE INDEX idx_apps_adopter ON adoption_applications(adopter_id);
CREATE INDEX idx_log_app ON application_status_log(application_id);
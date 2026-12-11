# Pawsitively Yours: Backend API

Node.js + Express + SQLite (`pawsitively.db`, via better-sqlite3). Default address: `http://localhost:3000`.
The Vite dev server proxies `/api` to the backend, so the frontend calls relative `/api/...` URLs.

All responses are JSON. Errors look like `{ "error": "message" }`. Validation errors also include `"details": { field: "message" }`.

## Running it

```
cd backend
npm install
node seed.js     # FIRST TIME ONLY: builds the tables and loads the CSV data
npm start        # or: npm run dev (auto-restart)
```

> **Never re-run `seed.js` on a database with real accounts.** It drops and recreates the `adopters`, `adoption_applications` and other tables, which deletes every registered user and their applications. It does not drop `pet_history`, so pets would be left pointing at deleted accounts.

### Environment variables (`backend/.env`, never commit this file)

| Variable | Needed for |
|---|---|
| `JWT_SECRET` | Signing login tokens (required for sign up / log in) |
| `SHELTER_KEY` | Shelter/admin actions (change application status, add FAQ) |
| `EMAIL_USER`, `EMAIL_PASS` | Sending email through Gmail. If missing, emails are logged to the console as `[EMAIL DRY RUN]` |
| `EMAIL_OVERRIDE` | Sends every email to this address instead of the real recipient. Use while testing |
| `CONTACT_TO` | Inbox that receives Contact form messages (falls back to `EMAIL_USER`, then `pawsitivelyyoursph@gmail.com`) |
| `PORT` | Server port (default 3000) |

## Authentication

| Type | How to send it | Used by |
|---|---|---|
| **User login** | Header `Authorization: Bearer <token>`. The token comes from register/login and lasts 7 days | `/api/auth/me...`, viewing your own application |
| **Shelter key** | Header `x-shelter-key: <SHELTER_KEY>` | Status updates, adding FAQs, viewing any application |

## Endpoint summary

| Method | Path | Auth | Purpose |
|---|---|---|---|
| GET | `/api/health` | none | Server check |
| POST | `/api/auth/register` | none | Create account |
| POST | `/api/auth/login` | none | Log in |
| GET | `/api/auth/me` | user | Profile, applications and pet history |
| PATCH | `/api/auth/me` | user | Edit name, phone, address |
| POST | `/api/auth/me/pets` | user | Add a pet to pet history |
| DELETE | `/api/auth/me/pets/:id` | user | Remove a pet |
| GET | `/api/cats` | none | Cat feed with filters |
| GET | `/api/cats/filters` | none | Values for filter dropdowns |
| GET | `/api/cats/:id` | none | One cat with shelter and medical records |
| GET | `/api/shelters` | none | Shelter list with available-cat counts |
| GET | `/api/shelters/:id` | none | One shelter with its cats |
| POST | `/api/applications` | optional user | Submit an adoption application |
| GET | `/api/applications/:id` | user (owner) or shelter key | View an application |
| PATCH | `/api/applications/:id/status` | shelter key | Update status |
| GET | `/api/faqs` | none | FAQs |
| POST | `/api/faqs` | shelter key | Add an FAQ |
| POST | `/api/contact` | none | Contact form |

Cat photos are served separately at `/images/cats/<cat_id>.png` (this path is on the backend, not under `/api`).

---

## Auth

### POST `/api/auth/register`
Body: `full_name` (required), `email` (required), `password` (required, min 8 characters), `contact_number`, `address` (optional).
If the email belongs to someone who applied earlier as a guest, that record is linked to the new account.

- **201** `{ message, token, adopter }`
- **400** `{ error: "Validation failed", details }`
- **409** An account with this email already exists
- **500** `JWT_SECRET` not set

`adopter` is `{ adopter_id, full_name, email, contact_number, address }`.

### POST `/api/auth/login`
Body: `email`, `password`.
- **200** `{ message, token, adopter }`
- **400** Email and password required
- **401** `Invalid email or password.` (same message for unknown email and wrong password)

### GET `/api/auth/me`  (user)
- **200**
  ```json
  {
    "adopter_id": 1, "full_name": "...", "email": "...", "contact_number": "...", "address": "...",
    "applications": [
      { "application_id": 1, "cat_id": 1, "cat_name": "Mochi", "photo_url": "/images/cats/1.png",
        "shelter_name": "...", "current_status": "submitted", "submitted_at": "2026-12-11",
        "latest_remarks": "Application received." }
    ],
    "pets": [
      { "pet_id": 1, "type": "Cat", "age": "2 years", "gender": "Female", "breed": "Puspin",
        "vaccinated": "Yes", "since": "2022", "status": "Alive", "traits": "Playful, Calm" }
    ]
  }
  ```
- **401** Not logged in, or token expired or invalid

### PATCH `/api/auth/me`  (user)
Body (all optional): `full_name`, `contact_number`, `address`. An empty `full_name` keeps the current name.
- **200** `{ message, adopter }`
- **401** Not logged in

Birthdate, age, gender and bio on the Profile page are **not stored** by the backend.

### POST `/api/auth/me/pets`  (user)
Body: `type` (required), and optionally `age`, `gender`, `breed`, `vaccinated`, `since`, `status`, `traits`. All saved as text (max 100 characters each, `traits` 300). Up to 50 pets per account.
- **201** `{ message: "Pet saved.", pet: { pet_id, type, age, ... } }`
- **400** Missing `type`, or 50-pet limit reached
- **401** Not logged in

### DELETE `/api/auth/me/pets/:id`  (user)
Only your own pets can be removed.
- **200** `{ message: "Pet removed.", pet_id }`
- **400** Id is not a number
- **404** Pet not found (or it belongs to someone else)
- **401** Not logged in

---

## Cats

### GET `/api/cats`
Query parameters (all optional):

| Parameter | Meaning |
|---|---|
| `status` | `available`, `pending`, `adopted`, or `all`. **Default hides adopted cats** |
| `breed` | Partial match |
| `sex` | `Male` or `Female` (case-insensitive) |
| `age` | `kitten` (0-11 months), `young` (12-35), `adult` (36-59), `senior` (60+) |
| `min_age`, `max_age` | Months |
| `location` | Partial match on the shelter's city |
| `shelter_id` | Number |
| `vaccinated`, `neutered` | `true` to require it |
| `q` | Search name, breed, color, temperament, description |
| `sort` | `newest` (default), `youngest`, `oldest`, `name` |
| `limit` | 1-50, default 12 |
| `offset` | Default 0 |

- **200** `{ total, limit, offset, cats: [ ... ] }`
- **400** Invalid `sex`, `age`, `min_age`, `max_age` or `shelter_id`

Each cat: `cat_id, shelter_id, name, age_months, age_label, age_group, sex, breed, color, temperament, description, photo_url, status, shelter_name, shelter_city, is_vaccinated, is_neutered`.

### GET `/api/cats/filters`
**200** `{ breeds, locations, sexes, age_groups: [{ value, min_months, max_months }], sort_options }`

### GET `/api/cats/:id`
**200** The cat fields above plus `shelter { shelter_id, name, address, city, facebook_url, email, contact_number }` and `medical_records [{ record_id, is_vaccinated, is_neutered, treatment_notes, record_date }]`.
**400** Id not a number, **404** Cat not found.

---

## Shelters

### GET `/api/shelters`
Optional: `location` (partial match on city), `q` (partial match on name, address or city). Sorted by name.
**200** `{ total, shelters: [{ shelter_id, name, address, city, facebook_url, email, contact_number, available_cats }] }`
`available_cats` counts cats with status `available`.

### GET `/api/shelters/:id`
**200** The shelter fields, `available_cats`, and `cats: [{ cat_id, name, age_months, sex, breed, color, photo_url, status, age_label }]` (adopted cats are excluded; `pending` cats are included).
**400** Id not a number, **404** Shelter not found.

---

## Adoption applications

### POST `/api/applications`
Body:
- Required: `cat_id`, `full_name`, `email`, `contact_number`, `address`
- Optional: `housing_type`, `pet_experience`, `reason`
- Optional: `details`, an object of extra answers. Values must be text, numbers or arrays; keys are cut to 60 characters; the whole thing must stay under 5000 characters. Stored as JSON in `form_details`.

Optionally send the login token. If the email belongs to a **registered** account, the saved name, phone and address are only updated when that account's token is sent. Guest records are always refreshed.

- **201** `{ message, application_id, cat, shelter, status: "submitted" }`
- **400** `{ error: "Validation failed", details }`
- **404** Cat not found
- **409** The cat is already adopted, or you already have an active (submitted, under review or approved) application for it
- **500** Could not save

Side effects: the status log gets a "submitted" entry, and emails go to the applicant and the shelter. Both are recorded in `email_notifications`. A failed email does not cancel the application.

### GET `/api/applications/:id`
Private. Send the owner's login token **or** the shelter key.
- **200** The application row (`application_id, cat_id, adopter_id, housing_type, pet_experience, reason, current_status, submitted_at, form_details`) plus `cat_name, cat_status, full_name, email` and `history: [{ status, remarks, changed_at }]`
- **401** No valid login or shelter key
- **404** Not found, or it belongs to someone else

### PATCH `/api/applications/:id/status`  (shelter key)
Body: `status` (`under review`, `approved` or `rejected`), `remarks` (optional; a default is used if empty).

Allowed changes:

| From | To |
|---|---|
| `submitted` | `under review`, `rejected` |
| `under review` | `approved`, `rejected` |
| `approved`, `rejected` | none (final) |

The cat's status follows along: `under review` makes an available cat `pending`; `approved` makes it `adopted`; `rejected` makes a `pending` cat `available` again, unless another application for the same cat is still under review or approved. The applicant is emailed.

- **200** `{ message, application_id, status, remarks }`
- **400** Invalid status
- **401** Missing or wrong shelter key
- **404** Application not found
- **409** Change not allowed from the current status
- **500** `SHELTER_KEY` not set

---

## FAQs

### GET `/api/faqs`
Optional `category` (case-insensitive exact match).
**200** `{ categories: [...], faqs: [{ faq_id, question, answer, category }] }`

### POST `/api/faqs`  (shelter key)
Body: `question`, `answer`, `category` (all required).
**201** The new FAQ row. **400** A field is missing. **401** Missing or wrong shelter key.

---

## Contact form

### POST `/api/contact`
Body: `name` (or `full_name`) and `email` and `message` are required; `subject` is optional. Limits: name 100 characters, subject 200, message 5000.

The message is saved to `contact_messages` first, then forwarded by email to `CONTACT_TO` with the sender as reply-to. `email_sent` is set to 1 only when an email was really sent (not in dry-run mode).

- **201** `{ message: "Message received.", message_id }`
- **400** `{ error: "Validation failed", details }`
- **429** More than 5 messages from the same IP in 10 minutes (the counter is in memory and resets when the server restarts)

---

## General errors

- Unknown `/api/...` path: **404** `{ "error": "Not found." }`
- Request body that is not valid JSON: **400** `{ "error": "Invalid JSON in request body." }`
- Unexpected server error: **500** `{ "error": "Something went wrong on the server." }`

## Known limitations

- **No email verification.** Anyone can register with any email, including one that belongs to a guest applicant, and will then see that person's applications.
- **No password reset.** The "Send reset link" button on the website is a demo.
- **Shelter actions use one shared key** (`SHELTER_KEY`), not per-shelter accounts.
- **Open CORS.** Any website may call the API. Fine for a class project, tighten it before real deployment.
- **Profile fields** birthdate, age, gender and bio are not stored.
- **The Contact form's spam limit** is in memory only.

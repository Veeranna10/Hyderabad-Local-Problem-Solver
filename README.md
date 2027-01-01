# Hyderabad FixIt

A local civic problem reporting platform: citizens report broken roads, garbage,
streetlight, water and drainage issues with a photo and pinned location, vote on
which ones are most urgent, and track them from **pending → assigned → resolved**.
Authorities get an admin dashboard to triage and update status.

- **Frontend:** React (Vite), React Router, Google Maps JavaScript API
- **Backend:** Node.js, Express, JWT auth, Multer (photo uploads)
- **Database:** MongoDB (Mongoose, with a `2dsphere` geo index for locations)

## Project structure

```
hyderabad-fixit/
├── backend/     Express API + MongoDB models
└── frontend/    React app (Vite)
```

## 1. Prerequisites

- Node.js 18+
- A MongoDB instance — either local (`mongod`) or a free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster
- A Google Maps JavaScript API key with the **Maps JavaScript API** enabled
  (optional — the app runs without one, but the map falls back to manual
  lat/lng fields instead of a clickable map)

## 2. Backend setup

```bash
cd backend
npm install
cp .env.example .env
# edit .env: set MONGO_URI, JWT_SECRET, and CLIENT_ORIGIN if needed
npm run seed     # optional: creates a demo admin + citizen + 6 sample complaints
npm run dev       # starts the API on http://localhost:5000
```

Demo accounts created by `npm run seed`:

| Role    | Email                          | Password   |
|---------|---------------------------------|------------|
| Admin   | admin@hyderabadfixit.gov.in     | admin123   |
| Citizen | ravi@example.com                | citizen123 |

## 3. Frontend setup

```bash
cd frontend
npm install
cp .env.example .env
# edit .env: set VITE_API_URL and VITE_GOOGLE_MAPS_API_KEY
npm run dev       # starts the app on http://localhost:5173
```

Open http://localhost:5173 in your browser.

## 4. How it works

- **Report a problem** — logged-in citizens fill in a title, description,
  category, upload a photo, and drop a pin on the map (or type coordinates if
  no Maps key is configured). This posts to `POST /api/complaints` as
  `multipart/form-data`.
- **Track status** — every complaint has a status of `pending`, `assigned`, or
  `resolved`, shown as a rubber-stamp badge, with a full history log.
- **Community voting** — any logged-in user can upvote a complaint once
  (`POST /api/complaints/:id/vote`, toggled per user) to signal urgency; the
  home feed can be sorted by vote count.
- **Admin dashboard** — accounts with `role: "admin"` (create one by hand in
  MongoDB, or promote the seeded demo admin) can see city-wide stats and
  change any ticket's status from a table view (`PATCH /api/complaints/:id/status`).
- **Map view** — `/map` plots every open complaint as a color-coded pin
  (orange = pending, blue = assigned, green = resolved) using the Google Maps
  JavaScript API.

## 5. API reference

| Method | Route                              | Auth        | Description |
|--------|-------------------------------------|-------------|-------------|
| POST   | `/api/auth/register`                | —           | Create an account |
| POST   | `/api/auth/login`                   | —           | Log in, returns a JWT |
| GET    | `/api/auth/me`                      | citizen     | Current user info |
| GET    | `/api/complaints`                   | —           | List complaints (`?category=&status=&ward=&sort=votes&mine=true`) |
| POST   | `/api/complaints`                   | citizen     | Create a complaint (multipart, field `photo`) |
| GET    | `/api/complaints/:id`                | —           | Complaint detail |
| DELETE | `/api/complaints/:id`                | owner/admin | Delete a complaint |
| POST   | `/api/complaints/:id/vote`           | citizen     | Toggle an upvote |
| PATCH  | `/api/complaints/:id/status`         | admin       | Update status (`pending`/`assigned`/`resolved`) |
| GET    | `/api/complaints/stats/summary`      | admin       | Counts by status/category for the dashboard |

## 6. Making a user an admin

The register endpoint always creates `role: "citizen"` accounts, on purpose —
admin accounts should be provisioned deliberately. Either run the seed script
(creates a ready-made admin), or flip a user's role directly in Mongo:

```js
// in a mongo shell / Compass
db.users.updateOne({ email: "you@example.com" }, { $set: { role: "admin" } })
```

## 7. Notes & next steps

- Photos are stored on local disk under `backend/uploads/` and served at
  `/uploads/<filename>`. For production, swap this for S3/Cloudinary.
- Add rate limiting / captcha on `/api/complaints` and `/api/auth` before
  exposing this publicly.
- The map picker and map view both fall back to a plain UI automatically if
  `VITE_GOOGLE_MAPS_API_KEY` is missing, so the app is fully usable while you
  wait on a key.

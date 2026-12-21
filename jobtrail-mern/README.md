# JobTrail – Job Application Tracker (MERN)

JobTrail helps job seekers keep every application in one place: where they applied, what stage each one is at, and what to do next. Spreadsheets get messy during a placement season; JobTrail gives a searchable, filterable pipeline with live stage counts.

## Features
- Add, edit and delete applications (company, role, status, date, location, posting link, notes)
- Move an application through **Wishlist, Applied, Interview, Offer / Rejected** with one click
- Filter by status, search by company or role (debounced)
- Pipeline bar and tab counts computed server-side with a MongoDB aggregation
- Validation on both client (instant feedback) and server (source of truth)
- Consistent API errors: 400 validation (with per-field details), 400 bad ID, 404, 500

## Tech stack
MongoDB + Mongoose · Express.js · React 18 (Vite) · Node.js · Jest + Supertest + mongodb-memory-server

## Architecture
```
jobtrail/
├── server/
│   ├── src/
│   │   ├── config/db.js               # Mongo connection
│   │   ├── models/Application.js      # schema, validation, index
│   │   ├── controllers/               # handlers (async wrapper, field whitelist)
│   │   ├── routes/applications.js     # REST routes
│   │   ├── middleware/errorHandler.js # central error + 404 handling
│   │   ├── app.js                     # Express app (importable for tests)
│   │   └── server.js                  # boot: connect DB, listen
│   └── tests/applications.test.js
└── client/src/
    ├── api.js                         # fetch wrapper, error normalisation
    ├── App.jsx                        # state + data loading
    └── components/                    # StatsBar, ApplicationForm, ApplicationList
```
Request flow: React component → `api.js` → Vite proxy `/api` → Express route → controller → Mongoose → MongoDB.

### API
| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/applications?status=&q=` | List, filter, search |
| GET | `/api/applications/stats` | Counts per status |
| POST | `/api/applications` | Create |
| GET / PUT / DELETE | `/api/applications/:id` | Read / update / delete |

## Setup
Prerequisites: Node 18+, MongoDB running locally or a MongoDB Atlas URI.

```bash
git clone <your-repo-url> && cd jobtrail

# backend
cd server
cp .env.example .env        # edit MONGO_URI if needed
npm install
npm run dev                 # http://localhost:5000

# frontend (new terminal)
cd client
npm install
npm run dev                 # http://localhost:5173
```

## Run tests
```bash
cd server && npm test
```
The first run downloads a MongoDB binary for `mongodb-memory-server`; no local DB is needed for tests.

## Screenshots
_Add screenshots to `docs/` and link them here:_
- `docs/dashboard.png` – pipeline, filters and list
- `docs/form-validation.png` – add form showing validation errors

## Testing and known limitations
Automated (`server/tests`): CRUD, validation failures, invalid and unknown IDs, filter/search, stats, field whitelisting. Frontend flows are checked manually.

Manual checklist: add with empty fields (errors shown) · add valid · change status from the list · edit · delete (confirm) · search · filter tabs · stop the API and confirm the error banner appears.

Limitations:
- No authentication; all data is shared in one collection (single-user tool)
- No pagination (fine for hundreds of records, not thousands)
- No frontend automated tests
- Search uses a case-insensitive regex, not a text index

## AI development experience – Code0
> **Fill this section in yourself, truthfully.** Reviewers want your real process, so replace the template below with what you actually did in Code0 and what you checked.

Use this format for 3–5 entries:

### 1. <Task, e.g. Designing the Mongoose schema>
- **How I used Code0 (prompt):** …
- **How it helped:** …
- **What I verified independently:** … (e.g. ran the API tests, checked documents in Compass, read the generated code line by line)
- **Outcome:** … (what you kept, changed or rejected, and why)

Task areas that match this codebase: (1) understanding/scaffolding the project structure, (2) REST controllers and error middleware, (3) React form with validation, (4) Jest/Supertest tests, (5) debugging or refactoring something that actually broke for you.

# mern-project
# JobTrail – Job Application Tracker

A full-stack MERN app that helps job seekers track every application in one place: where they applied, what stage each one is at, and what to do next. During a placement season, spreadsheets get messy. JobTrail gives a searchable, filterable pipeline with live stage counts.

## Features
- Add, edit and delete applications (company, role, status, date, location, posting link, notes)
- Move an application through Wishlist, Applied, Interview, Offer or Rejected from the list
- Filter by status and search by company or role (debounced)
- Pipeline bar and tab counts computed on the server with a MongoDB aggregation
- Validation on the client (instant feedback) and the server (source of truth)
- Consistent API errors: 400 validation with per-field details, 400 invalid ID, 404, 500

## Tech stack
MongoDB + Mongoose · Express.js · React 18 (Vite) · Node.js · Jest, Supertest, mongodb-memory-server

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

## Setup and installation
Prerequisites: Node 18+ and MongoDB (local) or a MongoDB Atlas connection string.

```bash
git clone <your-repo-url>
cd jobtrail
cd server && cp .env.example .env && npm install
cd ../client && npm install
```

## Running the application
```bash
# terminal 1 – API on http://localhost:5000
cd server && npm run dev

# terminal 2 – UI on http://localhost:5173
cd client && npm run dev
```

## Running tests
```bash
cd server && npm test
```
The first run downloads a MongoDB binary for mongodb-memory-server. No local database is needed for tests.

## Screenshots
![Dashboard](docs/dashboard.png)
![Validation errors](docs/form-validation.png)

## Testing and known limitations
Automated tests cover CRUD, validation failures, invalid and unknown IDs, filtering, search, stats and field whitelisting. Frontend flows were tested manually: [list what you actually checked].

Known limitations:
- No authentication; all data lives in one shared collection
- No pagination
- No automated frontend tests
- Search uses a case-insensitive regex instead of a text index

## AI development experience – Code0
I used the Code0 VS Code extension as a pair-programming assistant. I treated its output as a draft: I read it, ran it, and changed it where it was wrong. [One or two sentences on your overall experience: what it was good at, where you had to correct it.]

### 1. Understanding the project structure
- **Prompt:** "[what you asked]"
- **How it helped:** [e.g. proposed splitting `app.js` from `server.js` so tests can import the app]
- **What I verified:** [e.g. confirmed the supertest tests could import the app without opening a port]
- **Outcome:** [what you kept or changed]

### 2. Building the REST API and error handling
- **Prompt:** "[…]"
- **How it helped:** […]
- **What I verified:** [e.g. hit each endpoint in Postman, checked documents in MongoDB Compass, tried invalid IDs and bodies]
- **Outcome:** […]

### 3. React form with validation
- **Prompt:** "[…]"
- **How it helped:** […]
- **What I verified:** [e.g. tested empty fields, a bad URL, and server-side errors showing under the right inputs]
- **Outcome:** […]

### 4. Writing tests
- **Prompt:** "[…]"
- **How it helped:** […]
- **What I verified:** [e.g. broke the code on purpose to confirm each test fails when it should]
- **Outcome:** […]

### 5. Debugging
- **Prompt:** "[paste the real error you gave it]"
- **How it helped:** […]
- **What I verified:** […]
- **Outcome:** [the actual bug and fix]

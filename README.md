# Student Management System

A Student Management System built with Node.js, Express, EJS, Bootstrap 5 and PostgreSQL (via Prisma ORM). It has a web dashboard and a REST API for creating, viewing, updating and deleting student records.

## Features

- Create, view, edit and delete students (delete asks for confirmation)
- Search by name, email or ID; filter by course
- Dashboard with total students, total courses and average marks
- Server-side validation (plus matching client-side messages), duplicate email prevention
- JSON REST API with proper status codes and centralized error handling
- Cloud-ready configuration (environment variables, `/health` endpoint, graceful shutdown)

## Project structure

```
app.js                  Express app (middleware, routes, error handling)
server.js               Starts the HTTP server
prisma.config.js        Prisma CLI configuration (reads DATABASE_URL)
prisma/schema.prisma    Student model
prisma/migrations/      SQL migrations
prisma/client.js        Shared Prisma client
routes/                 api.routes.js (REST), web.routes.js (pages)
controllers/            Request handlers for the API and the pages
services/               All database operations
middleware/             Validation, AppError, error handler
views/                  EJS templates
public/css, public/js   Stylesheet and client-side JavaScript
postman/                Postman collection
scripts/api-test.js     Automated API check (all CRUD + edge cases)
```

## Prerequisites

- Node.js 20.19 or newer (`node -v`)
- npm (comes with Node.js)
- PostgreSQL 14 or newer, installed locally
- Postman (optional, for API testing)

## PostgreSQL setup

1. Install PostgreSQL and make sure the server is running (on Windows the installer sets it up as a service; remember the password you chose for the `postgres` user).
2. Create the database:

   ```bash
   psql -U postgres -c "CREATE DATABASE student_management;"
   ```

   (Or open pgAdmin, right-click Databases, Create, Database, and name it `student_management`.)

## Environment variables

Copy the example file and edit it:

```bash
cp .env.example .env        # Windows PowerShell: Copy-Item .env.example .env
```

| Variable       | Description                                              | Example |
|----------------|----------------------------------------------------------|---------|
| `DATABASE_URL` | PostgreSQL connection string                             | `postgresql://postgres:yourpassword@localhost:5432/student_management` |
| `PORT`         | Port the server listens on (default 3000)                | `3000` |
| `NODE_ENV`     | `development` or `production` (hides internal error text in production) | `development` |

If your password contains special characters (`@`, `#`, `/` ...), URL-encode them in `DATABASE_URL`. `.env` is git-ignored; never commit it.

## Install dependencies

```bash
npm install
```

This also runs `prisma generate` (the `postinstall` script).

## Run the database migration

```bash
npx prisma migrate dev
```

This applies `prisma/migrations/20261217000000_init` and creates the `students` table. Useful extras:

```bash
npx prisma migrate status     # show applied/pending migrations
npx prisma studio             # browse the data in a web UI
npx prisma migrate deploy     # apply migrations in production (no prompts)
```

## Start the application

```bash
npm start            # production-style start: node server.js
npm run dev          # restarts automatically when files change
```

Open http://localhost:3000. Records are stored in PostgreSQL and persist across restarts.

## Using the web app

- Dashboard (`/`): statistics, search box, course filter and the student table.
- Add student (`/students/new`): form with validation messages.
- Click a student's name to see details; use Edit or Delete from the table or the detail page.

## API documentation

Base URL: `http://localhost:3000`. All API responses are JSON.

| Method | Endpoint             | Description                | Success | Errors |
|--------|----------------------|----------------------------|---------|--------|
| GET    | `/api/students`      | List students (optional `?q=` search by name/email/ID and `?course=` filter) | 200 | |
| GET    | `/api/students/:id`  | Get one student            | 200 | 400 bad ID, 404 not found |
| POST   | `/api/students`      | Create a student           | 201 | 400 validation, 409 duplicate email |
| PUT    | `/api/students/:id`  | Update a student (send all fields) | 200 | 400, 404, 409 |
| DELETE | `/api/students/:id`  | Delete a student           | 200 | 400, 404 |

Also: `GET /health` returns `{"status":"ok","database":"connected"}` (503 if the database is unreachable).

### Student fields

| Field   | Rules |
|---------|-------|
| `name`   | Required, up to 100 characters |
| `email`  | Required, valid format, unique (stored lowercase) |
| `course` | Required, up to 100 characters |
| `marks`  | Required number from 0 to 100 |

`id`, `createdAt` and `updatedAt` are generated by the server.

### Example

```http
POST /api/students
Content-Type: application/json

{ "name": "Asha Rao", "email": "asha.rao@example.com", "course": "BE CSE", "marks": 88.5 }
```

```json
{
  "success": true,
  "message": "Student created successfully.",
  "data": {
    "id": 1, "name": "Asha Rao", "email": "asha.rao@example.com",
    "course": "BE CSE", "marks": 88.5,
    "createdAt": "2026-12-17T09:44:43.774Z", "updatedAt": "2026-12-17T09:44:43.774Z"
  }
}
```

Errors use one shape:

```json
{ "success": false, "error": { "message": "Validation failed", "details": { "marks": "Marks must be between 0 and 100." } } }
```

## Postman testing

1. Start the app (`npm start`).
2. In Postman choose Import and select `postman/Student-Management-System.postman_collection.json`.
3. The collection variable `baseUrl` defaults to `http://localhost:3000` (change it to test a deployed URL or another device, e.g. `http://192.168.1.10:3000`).
4. Open the collection and click Run to execute everything in order. The folders are:
   - **CRUD**: create (stores the new ID in `studentId`), list, search, filter, get by ID, update.
   - **Edge cases**: duplicate email (409), invalid email (400), marks below 0 and above 100 (400), missing fields (400), non-existent ID for GET/PUT/DELETE (404), invalid ID format (400).
   - **Cleanup**: deletes the student and confirms it is gone (404).
5. Each request has a test script, so the runner shows pass/fail per request.

Without Postman, run the same checks from the terminal while the server is running:

```bash
npm run test:api
```

## Preparing for cloud deployment (later)

Nothing is deployed by this project. It is ready for it because:

- All configuration comes from environment variables (`DATABASE_URL`, `PORT`, `NODE_ENV`); no credentials are in the code.
- `npm start` is the production start command; run `npx prisma migrate deploy` before it to apply migrations.
- The server binds to `PORT` and shuts down cleanly on `SIGTERM`.
- `/health` can be used as a health-check URL.
- For a hosted database that requires SSL, append `?sslmode=require` to `DATABASE_URL`.

## Troubleshooting

- `DATABASE_URL is not set`: create `.env` from `.env.example`.
- `Can't reach database server` / `password authentication failed`: check that PostgreSQL is running and the user, password, host, port and database name in `DATABASE_URL` are right.
- Port already in use: change `PORT` in `.env`.

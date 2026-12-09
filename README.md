# Habits

A habit tracker with a REST API, a web app and a mobile app, written in TypeScript.

> Based on a course project, being extended with full features, tests, CI and deployment. Work in progress.

## Structure

| Folder | Stack |
|---|---|
| `server/` | Node.js, Fastify, Prisma, SQLite |
| `web/` | React, Vite, Tailwind CSS |
| `mobile/` | React Native, Expo, NativeWind |

## Running locally

Requirements: Node.js 20.19 or newer (tested with 24) and npm.

### Server

```bash
cd server
npm install
npx prisma migrate dev   # creates the local SQLite database
npm run dev              # http://localhost:3333
```

### Web

```bash
cd web
npm install
npm run dev
```

### Mobile

```bash
cd mobile
npm install
npm start                # open with Expo Go or an emulator
```

## API

Dates are calendar days in `YYYY-MM-DD` format and are stored as midnight UTC.

| Method | Route | Description |
|---|---|---|
| `POST` | `/habits` | Create a habit. Body: `{ "title": "Read", "weekDays": [1, 3, 5], "startDate"?: "2024-06-24" }`. `weekDays` uses 0 = Sunday … 6 = Saturday. Returns `201 { id }`. |
| `GET` | `/day?date=2024-06-24` | Habits scheduled for that day (`possibleHabits`) and the ids of the ones completed (`completedHabits`). |
| `PATCH` | `/habits/:id/toggle` | Mark or unmark a habit. Body: `{ "date"?: "2024-06-24" }` (defaults to today, UTC). Returns `{ date, completed }`. |
| `GET` | `/summary` | For every day with activity: `{ date, completed, amount }`, where `amount` is how many habits were scheduled. |

Errors: `400` for invalid input (with Zod `issues`), `404` for an unknown habit, `422` when toggling a future day or a day the habit is not scheduled for.

## Status

- [x] Database schema and migrations
- [x] API routes (create habit, day view, toggle, summary) with tests
- [ ] Web screens
- [ ] Mobile screens
- [ ] Tests and CI
- [ ] Deployment

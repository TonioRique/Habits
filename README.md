# Habits

[![CI](https://github.com/TonioRique/Habits/actions/workflows/ci.yml/badge.svg)](https://github.com/TonioRique/Habits/actions/workflows/ci.yml)

A habit tracker with a REST API, a web app and a mobile app, written in TypeScript.

> Based on a course project, extended with a reworked API, an accessible SVG heatmap, optimistic updates, time zone handling and automated tests. Work in progress: the mobile app and deployment are next.

![Habit heatmap](docs/home.png)

![Day details with the habit checklist](docs/day.png)

## What I added to the course project

- **API**: all routes rebuilt with Zod validation and clear error codes (400, 404, 422), the summary rewritten without SQLite-only raw SQL, and 32 Vitest tests against an isolated test database.
- **Time zones**: days are calendar dates, not timestamps. The browser sends its local date, so a habit checked at 23:30 in São Paulo counts for that day, even though it is already the next day in UTC. Both unit and end-to-end tests cover this case.
- **Accessible SVG heatmap**, built from scratch: it works as an ARIA grid with one tab stop, arrow key navigation and a spoken label for every day.
- **Optimistic updates**: checking a habit updates the checklist, progress bar and heatmap at once, and rolls back with a message if the server rejects it.
- **Tests**: Vitest, Testing Library and MSW for the web components; Playwright end-to-end tests that run the production build against the real API.
- **Upgrades and cleanup**: React 19, Vite 8, Tailwind 4, Fastify 5, Prisma 6. Removed a committed `node_modules`, a local database and IDE files from the repository.

## Structure

| Folder             | Stack                                                                                      |
| ------------------ | ------------------------------------------------------------------------------------------ |
| `server/`          | Node.js, Fastify, Prisma, SQLite, Zod, Vitest                                              |
| `packages/shared/` | Dates, heatmap layout, API client and TanStack Query hooks used by the web and mobile apps |
| `web/`             | React, TypeScript, Vite, Tailwind CSS, TanStack Query, Radix UI, Vitest, Playwright        |
| `mobile/`          | React Native, Expo, NativeWind (not updated yet)                                           |

## Running locally

Requirements: Node.js 20.19 or newer (tested with 24) and npm. The repository is an npm workspace, so dependencies are installed once from the root.

```bash
npm install

cp server/.env.example server/.env    # on Windows PowerShell: copy server.env.example server.env
npx -w server prisma migrate dev      # creates the SQLite database and seeds sample data

npm run dev:server                    # API on http://localhost:3333
npm run dev:web                       # web app on http://localhost:5173 (in another terminal)
```

To reset the sample data at any time: `npx -w server prisma db seed`.

The web app calls `http://localhost:3333` by default. To use another API, copy `web/.env.example` to `web/.env` and change `VITE_API_URL`.

### Mobile

```bash
cd mobile
npm install
npm start                             # open with Expo Go or an emulator
```

## Testing

From the root:

```bash
npm test                              # unit tests for shared, server and web
npm run lint
npm run typecheck
npm run format:check

npx -w web playwright install chromium   # once
npm run test:e2e -w web               # end-to-end: starts the API and the web build itself
```

The server tests use a separate `test.db`, and the end-to-end tests start their own API on port 3334 with a fresh database, so neither touches your local data. GitHub Actions runs all of the above on every push and pull request.

## Accessibility

The heatmap can be used without a mouse:

| Key               | Action                                                                  |
| ----------------- | ----------------------------------------------------------------------- |
| `Tab`             | Move into the heatmap (lands on the last focused day, today by default) |
| Arrow keys        | Previous or next day (up/down), previous or next week (left/right)      |
| `Home` / `End`    | First visible day / today                                               |
| `Enter` / `Space` | Open the day's checklist                                                |
| `Esc`             | Close the checklist and return to the day                               |

Each day is announced as, for example, "Monday, June 24, 2024: 2 of 4 habits completed".

## API

Dates are calendar days in `YYYY-MM-DD` format and are stored as midnight UTC.

| Method  | Route                  | Description                                                                                                                                                      |
| ------- | ---------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `POST`  | `/habits`              | Create a habit. Body: `{ "title": "Read", "weekDays": [1, 3, 5], "startDate"?: "2024-06-24" }`. `weekDays` uses 0 = Sunday … 6 = Saturday. Returns `201 { id }`. |
| `GET`   | `/day?date=2024-06-24` | Habits scheduled for that day (`possibleHabits`) and the ids of the ones completed (`completedHabits`).                                                          |
| `PATCH` | `/habits/:id/toggle`   | Mark or unmark a habit. Body: `{ "date"?: "2024-06-24" }` (defaults to today, UTC). Returns `{ date, completed }`.                                               |
| `GET`   | `/summary`             | For every day with activity: `{ date, completed, amount }`, where `amount` is how many habits were scheduled.                                                    |

Errors: `400` for invalid input (with Zod `issues`), `404` for an unknown habit, `422` when toggling a future day or a day the habit is not scheduled for.

## Status

- [x] Database schema and migrations
- [x] API routes with tests
- [x] Web app with unit and end-to-end tests
- [ ] Mobile app
- [x] ESLint, Prettier and GitHub Actions for the server and web
- [ ] Deployment

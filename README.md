# Habits

[![CI](https://github.com/TonioRique/Habits/actions/workflows/ci.yml/badge.svg)](https://github.com/TonioRique/Habits/actions/workflows/ci.yml)

A habit tracker with a REST API, a web app and a mobile app, written in TypeScript.

> Based on a course project, extended with a reworked API, an accessible SVG heatmap, optimistic updates, time zone handling and automated tests. Work in progress: deployment is next.

![Habit heatmap](docs/home.png)

![Day details with the habit checklist](docs/day.png)

<p>
  <img src="docs/mobile-home.jpg" alt="Mobile app: progress heatmap" width="260" />
  <img src="docs/mobile-day.jpg" alt="Mobile app: habits of the day" width="260" />
</p>

## What I added to the course project

- **API**: all routes rebuilt with Zod validation and clear error codes (400, 404, 422), the summary rewritten without SQLite-only raw SQL, and 32 Vitest tests against an isolated test database.
- **Time zones**: days are calendar dates, not timestamps. The browser sends its local date, so a habit checked at 23:30 in São Paulo counts for that day, even though it is already the next day in UTC. Both unit and end-to-end tests cover this case.
- **Accessible SVG heatmap**, built from scratch: it works as an ARIA grid with one tab stop, arrow key navigation and a spoken label for every day.
- **Optimistic updates**: checking a habit updates the checklist, progress bar and heatmap at once, and rolls back with a message if the server rejects it.
- **Tests**: Vitest, Testing Library and MSW for the web components; Playwright end-to-end tests that run the production build against the real API.
- **Mobile app** rewritten on Expo SDK 58 with Expo Router: heatmap, day checklist and new habit form. It shares dates, the heatmap layout, the API client and the optimistic query hooks with the web app through an npm workspace package. Every control has a role, label and state for VoiceOver and TalkBack, and Jest with React Native Testing Library covers the screens.
- **Upgrades and cleanup**: React 19, Vite 8, Tailwind 4, Fastify 5, Prisma 6. Removed a committed `node_modules`, a local database and IDE files from the repository.

## Structure

| Folder             | Stack                                                                                      |
| ------------------ | ------------------------------------------------------------------------------------------ |
| `server/`          | Node.js, Fastify, Prisma, SQLite, Zod, Vitest                                              |
| `packages/shared/` | Dates, heatmap layout, API client and TanStack Query hooks used by the web and mobile apps |
| `web/`             | React, TypeScript, Vite, Tailwind CSS, TanStack Query, Radix UI, Vitest, Playwright        |
| `mobile/`          | React Native, Expo SDK 58, Expo Router, TanStack Query, Jest, React Native Testing Library |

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

With the server running:

```bash
npm run dev:mobile                    # scan the QR code with Expo Go, or press w for the browser
```

The app calls the API on the same machine that runs Expo, port 3333, so a phone on the same Wi-Fi network works without changes. To use another API, set `EXPO_PUBLIC_API_URL` in `mobile/.env`.

## Testing

From the root:

```bash
npm test                              # unit tests for shared, server, web and mobile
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

## Deployment

Everything runs on free plans:

| Part     | Service                   | Notes                                                                                                                    |
| -------- | ------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| Web app  | Vercel (Hobby)            | Root directory `web`, with `VITE_API_URL` set to the API address                                                         |
| API      | Render (Free web service) | Configured by [`render.yaml`](render.yaml). It sleeps when idle, so the first request after a while takes about a minute |
| Database | Turso (Free)              | SQLite in the cloud. The API uses it through Prisma's libSQL adapter when `TURSO_DATABASE_URL` is set                    |

Setting up the database once:

```bash
export TURSO_DATABASE_URL="libsql://…" TURSO_AUTH_TOKEN="…"
npm run db:migrate:turso -w server   # applies the Prisma migrations
npx -w server prisma db seed          # optional sample data
```

The API reads `CORS_ORIGIN` (comma-separated) to allow only the web app's address. The mobile app is not affected by CORS.

## Status

- [x] Database schema and migrations
- [x] API routes with tests
- [x] Web app with unit and end-to-end tests
- [x] Mobile app with component tests
- [x] ESLint, Prettier and GitHub Actions for every package
- [ ] Deployment

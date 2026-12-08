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

Requirements: Node.js 20+ and npm.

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

## Status

- [x] Database schema and migrations
- [ ] API routes (create habit, day view, toggle, summary)
- [ ] Web screens
- [ ] Mobile screens
- [ ] Tests and CI
- [ ] Deployment

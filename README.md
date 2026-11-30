# MediSlot — Next.js App Router

This project is the Next.js migration of the supplied MediSlot React + Vite application. The existing interface, CSS, video assets, interactive screens, API client, validation, dashboards, and Express/MongoDB backend are retained.

## Stack
- Next.js 15 App Router
- React 18
- Tailwind CSS 3
- Axios, Zustand, Zod, Recharts, Lucide React, React Hot Toast
- Express + MongoDB backend in `server/`

## Requirements
- Node.js 20.9 or newer
- MongoDB running locally or a configured MongoDB connection string

## Run the frontend
From the project root:

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open `http://localhost:3000`. On Windows PowerShell, create the environment file with `Copy-Item .env.example .env.local`.

## Run the backend
Open a second terminal:

```bash
cd server
npm install
```

Copy `server/.env.example` to `server/.env`, set `MONGO_URI` and a strong `JWT_SECRET`, then run:

```bash
npm run dev
```

To load sample data, run `npm run seed` from the `server` folder after configuring the database.

## Production build

```bash
npm run build
npm start
```

## App Router pages
- Public: `/`, `/home`, `/doctors`, `/doctors/[id]`, `/login`, `/register`, `/unauthorized`, `/queue-display`
- Patient: `/patient/dashboard`, `/patient/appointments`, `/patient/book/[doctorId]`, `/patient/confirmation/[appointmentId]`, `/patient/tokens`, `/patient/reports`, `/patient/profile`
- Doctor: `/doctor/dashboard`, `/doctor/appointments`, `/doctor/queue`, `/doctor/availability`, `/doctor/patients`, `/doctor/reports`, `/doctor/profile`
- Admin: `/admin/dashboard`, `/admin/doctors`, `/admin/patients`, `/admin/appointments`, `/admin/queues`

## Migration notes
- Routing is implemented by the Next.js `app/` directory. Navigation uses `next/link` and hooks from `next/navigation`; React Router and the previous router compatibility shim are not used.
- Interactive legacy page components are client components because they use React state, browser storage, and event handlers.
- Authentication retains the original JWT/localStorage approach.
- The Express/MongoDB API remains a separate service under `server/`; it has not been rewritten as Next.js route handlers.
- Set `NEXT_PUBLIC_API_URL` in `.env.local` if the API is hosted somewhere other than `http://localhost:5000/api`.
- Do not commit `.env`, `.env.local`, or `server/.env`.

## Verification
The source migration and route wiring have been reviewed. Dependency installation and a production build still need to be run in an environment with npm registry access; the archive is not represented as build-verified.

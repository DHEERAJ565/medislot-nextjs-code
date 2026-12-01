# MediSlot — Full-Stack Next.js App Router

MediSlot is a **100% Next.js 15 App Router** full-stack application (React 18 UI + Next.js API Route Handlers + MongoDB/Mongoose).

## Stack
- **Framework**: Next.js 15 App Router (Frontend pages + Backend `app/api/*` Route Handlers)
- **UI**: React 18, Tailwind CSS 3, Lucide React, Recharts, React Hot Toast
- **State & Validation**: Zustand, Zod, Axios
- **Database & Auth**: MongoDB + Mongoose, JWT (`jsonwebtoken`), `bcryptjs`
- **Reports**: Native `FormData` PDF upload/download + `pdfkit` sample PDF generation

## Requirements
- Node.js 20.9 or newer
- MongoDB running locally or a configured `MONGO_URI`

## Run locally
From the project root (`medislot-nextjs-code`):

```bash
npm install
cp .env.example .env.local
```

On Windows PowerShell:

```powershell
Copy-Item .env.example .env.local
```

Set `MONGO_URI` and a strong `JWT_SECRET` in `.env.local`, optionally seed sample data, and start Next.js:

```bash
npm run seed
npm run dev
```

Open `http://localhost:3000`.

## Production build

```bash
npm run build
npm start
```

## App Router pages
- **Public**: `/`, `/home`, `/doctors`, `/doctors/[id]`, `/login`, `/register`, `/unauthorized`, `/queue-display`
- **Patient**: `/patient/dashboard`, `/patient/appointments`, `/patient/book/[doctorId]`, `/patient/confirmation/[appointmentId]`, `/patient/tokens`, `/patient/reports`, `/patient/profile`
- **Doctor**: `/doctor/dashboard`, `/doctor/appointments`, `/doctor/queue`, `/doctor/availability`, `/doctor/patients`, `/doctor/reports`, `/doctor/profile`
- **Admin**: `/admin/dashboard`, `/admin/doctors`, `/admin/patients`, `/admin/appointments`, `/admin/queues`

## Next.js API Route Handlers (`app/api/`)
- `/api/health`
- `/api/auth/*` (`register`, `login`, `me`, `profile`, `change-password`)
- `/api/doctors/*` (listing/filtering, `meta/specializations`, `my/patients`, `[id]`)
- `/api/appointments/*` (`slots/[doctorId]`, booking, `my`, `doctor`, `[id]`, `cancel`, `reschedule`, `consultation`)
- `/api/queue/*` (`all/live`, `my-token-status`, `[doctorId]`, `call-next`, `skip`, `complete`)
- `/api/reports/*` (`upload`, `my`, `doctor`, `[id]/download`, `[id]`)
- `/api/admin/*` (`stats`, `doctors`, `doctors/[id]/toggle-status`, `patients`, `patients/[id]/toggle-status`, `appointments`)

# Sports Ground Ticketing System (Full-Stack Web Application)

Full-stack version of the Sports Ground Ticketing System built inside `web/` while keeping the C++ DSA console project untouched at the repository root.

## Tech Stack

- **Frontend:** React 19 + Vite + Bootstrap 5 (`web/frontend`)
- **Backend:** Node.js + NestJS 11 + TypeORM (`web/backend`)
- **Database:** PostgreSQL
- **Authentication:** JWT (`@nestjs/jwt`, `passport-jwt`) with `USER` and `ADMIN` roles

## Features

- **Authentication & Roles:** Register/Sign In with JWT; `ADMIN` and `USER` (spectator) role guards.
- **Submit Booking Request:** Spectators or admins submit match/event booking requests into the pending FIFO queue.
- **Pending Queue (FIFO):** Ordered oldest-first (`createdAt ASC`); admins can approve or reject the next request in FIFO order or process individual requests.
- **Confirmed Tickets:** Search by Ticket ID, spectator name, or match/event, and cancel confirmed tickets.
- **Cancellation History (LIFO):** Displays cancelled tickets most-recently-cancelled-first (`cancelledAt DESC`).
- **System Statistics:** Live counts of confirmed, pending, cancelled, and total stored records.

## Database Setup (PostgreSQL)

1. Open pgAdmin or `psql` and create the database:
   ```sql
   CREATE DATABASE ground_ticketing_db;
   ```
2. Update `web/backend/.env` with your PostgreSQL credentials (`DB_USERNAME`, `DB_PASSWORD`, `DB_NAME`).
   TypeORM (`synchronize: true`) will automatically create the `users` and `tickets` tables on startup and seed two demo accounts:
   - **Admin:** `admin@groundticketing.com` / `Admin@123`
   - **Spectator:** `ali@groundticketing.com` / `User@123`

## Running Locally

### 1. Backend (NestJS)

```bash
cd web/backend
npm install
npm run start:dev
```

The API listens on `http://localhost:3000/api`.

### 2. Frontend (React + Bootstrap)

```bash
cd web/frontend
npm install
npm run dev
```

Open `http://localhost:5173` in your browser (Vite proxies `/api` requests to `http://localhost:3000`).

## Running Backend Unit Tests

```bash
cd web/backend
npm test
```

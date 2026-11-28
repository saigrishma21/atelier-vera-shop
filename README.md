# ATELIER VÉRA — Proctored Full-Stack Shopping App (PostgreSQL)

Full-stack shopping application with **React + Vite + Tailwind CSS** frontend, **Node.js + Express** backend, and **PostgreSQL** database persistence (`users`, `sessions`, `products`, `cart_items`, `orders`, `order_items`).

## Key Features
- **Register-First Flow**: Landing page opens the Register form (`/register`), stores user credentials (salted `scrypt` hash) in PostgreSQL, then directs the user to Login (`/login`).
- **Proctored Session Rules**:
  - Unauthenticated users cannot access `/dashboard/*` or protected APIs (`401` + redirect to `/login`).
  - Once logged in, an active session is tracked in PostgreSQL `sessions` table (`is_active = TRUE`).
  - Attempting to log in again (or visit `/login` or `/register`) before clicking **Logout** is blocked (`409 Conflict` on backend + auto-redirect on frontend).
  - Clicking the **top-right Logout button** invalidates the session in PostgreSQL (`is_active = FALSE`), clears the `HttpOnly` cookie, and permits logging in again.
- **Left-Sidebar Dashboard**: Switch between **Watches**, **Shoes**, **Dresses**, **All Collections**, **My Orders**, and **Database Records** (live PostgreSQL snapshot).

## Run Locally with PostgreSQL
1. Create a free PostgreSQL database on [Neon](https://neon.tech), [Supabase](https://supabase.com), [Render](https://render.com), or local PostgreSQL.
2. Copy `.env.example` to `.env` and set your `DATABASE_URL`:
   ```bash
   DATABASE_URL=postgresql://user:password@host:5432/dbname?sslmode=require
   ```
3. Install, build, and start:
   ```bash
   npm install
   npm run build
   npm start
   ```
   Open `http://localhost:3000`.
4. View PostgreSQL tables anytime in terminal:
   ```bash
   npm run db:view
   ```

## One-Click Cloud Deployment (Render Blueprint)
Push to GitHub and deploy via **Render -> New + -> Blueprint** using `render.yaml` — Render automatically provisions a managed **PostgreSQL** database (`atelier-vera-db`) and injects `DATABASE_URL` into the web service.

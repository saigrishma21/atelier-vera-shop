# ATELIER VÉRA — Proctored Full-Stack Shopping App

Full-stack shopping application with **React + Vite + Tailwind CSS** frontend, **Node.js + Express** backend, and **SQLite** database persistence (`users`, `sessions`, `products`, `cart_items`, `orders`, `order_items`).

## Key Features
- **Register-First Flow**: Landing page opens the Register form (`/register`), stores user credentials (salted `scrypt` hash) in SQLite, then directs the user to Login (`/login`).
- **Proctored Session Rules**:
  - Unauthenticated users cannot access `/dashboard/*` or protected APIs (`401` + redirect to `/login`).
  - Once logged in, an active session is tracked in SQLite `sessions` table (`is_active = 1`).
  - Attempting to log in again (or visit `/login` or `/register`) before clicking **Logout** is blocked (`409 Conflict` on backend + auto-redirect on frontend).
  - Clicking the **top-right Logout button** invalidates the session in SQLite (`is_active = 0`), clears the `HttpOnly` cookie, and permits logging in again.
- **Left-Sidebar Dashboard**: Switch seamlessly between **Watches**, **Shoes**, **Dresses**, **All Collections**, and **My Orders**, with search, sorting, variant selection, persistent shopping bag, and database-backed order checkout.

## Run Locally
```bash
npm install
npm run build
npm start
```
Open `http://localhost:3000`.

## Quick Cloud Deployment (< 5 minutes)
1. Push this repo to GitHub.
2. Connect the repo on **Render** (`render.yaml` included) or **Railway** (uses `Dockerfile` or `npm run build` + `npm start`).


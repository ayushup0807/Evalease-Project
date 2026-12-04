# EvalEase

Exam centre review platform. React (Vite) + Node/Express, MySQL with SQLite fallback.

## Features
- Centre listing with search
- Centre page: overall rating, star distribution, category ratings, recommend %
- Reviews with title, likes, dislikes; sort, filter and "Helpful" votes
- Invite-based review form, one review per user per centre; names not shown publicly
- Analytics with year and department filters

## Run locally
Backend:

    cd server
    npm install
    cp .env.example .env
    npm run dev

Open http://localhost:9000/api/seed once for demo data.

Frontend:

    cd client
    npm install
    npm run dev

- Reviews: http://localhost:8080/
- Write a review: http://localhost:8080/write?email=student@example.com

## Deploy
**Backend (Render web service):** Root Directory `server`, Build `npm install`, Start `npm start`.
Open `<backend-url>/api/seed` once.

**Frontend (Cloudflare Pages, connected to GitHub):** Root directory `client`, Build command `npm run build`,
Output directory `dist`, environment variable `VITE_API_URL=<backend-url>` (no trailing slash).

## Limitations (demo project)
- The `?email=` link is not secure authentication; anyone who knows an invited email can use it.
- Analytics has no login.
- SQLite data on free hosting may be lost on restart or redeploy; use hosted MySQL for permanent data.

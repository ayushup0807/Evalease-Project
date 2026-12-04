# ⭐ EvalEase

**An exam centre review and analytics platform.** Invited students and faculty rate exam centres and share what worked and what didn't. Everyone else can compare centres at a glance.

## 📑 Contents

- [Features](#-features)
- [Tech Stack](#-tech-stack)
- [Architecture](#-architecture)
- [Getting Started](#-getting-started)
- [Environment Variables](#-environment-variables)
- [API Reference](#-api-reference)
- [Project Structure](#-project-structure)
- [Deployment](#️-deployment)
- [Limitations and Roadmap](#-limitations-and-roadmap)

## ✨ Features

| Area | What you get |
|---|---|
| 🏫 **Centres** | Searchable list with overall rating and recommendation percentage |
| 📊 **Centre page** | Star distribution and category ratings (cleanliness, water, seating, staff, infrastructure) |
| 📝 **Reviews** | Title, likes, dislikes, star ratings and a recommend Yes/No |
| 🔎 **Discovery** | Sort by newest, most helpful, highest or lowest; filter by rating and role |
| 👍 **Helpful votes** | One vote per invited user per review |
| 🕶️ **Privacy** | Names and emails are not shown on reviews (role and department are) |
| 📈 **Analytics** | Compare centres, filtered by year of study and department |

## 🛠 Tech Stack

- **Frontend:** React, Vite, React Router, Lucide icons
- **Backend:** Node.js, Express
- **Database:** MySQL, with automatic SQLite fallback

## 🧩 Architecture

```mermaid
flowchart LR
  U[Student / Faculty] --> C[React client]
  C -->|REST / JSON| S[Express API]
  S --> M[(MySQL)]
  S -. fallback .-> L[(SQLite)]
```

## 🚀 Getting Started

### Prerequisites

- [Node.js](https://nodejs.org) (LTS) and npm
- MySQL (optional)

### 1. Backend

```bash
cd server
npm install
cp .env.example .env      # Windows: copy .env.example .env
npm run dev
```

The API runs on `http://localhost:9000`. Open `http://localhost:9000/api/seed` once to add demo data.

### 2. Frontend (in a second terminal)

```bash
cd client
npm install
npm run dev
```

### 3. Try it

| Page | URL |
|---|---|
| All centres | http://localhost:8080/ |
| Write a review (student) | http://localhost:8080/write?email=student@example.com |
| Write a review (faculty) | http://localhost:8080/write?email=faculty@example.com |
| Analytics | http://localhost:8080/analytics |

> Entries marked `[Demo]` are sample data.

## 🔐 Environment Variables

**`server/.env`**

| Variable | Description |
|---|---|
| `PORT` | API port (default `9000`) |
| `DB_HOST`, `DB_USER`, `DB_PASS`, `DB_NAME` | MySQL connection. Leave blank to use SQLite |

For MySQL, create the database first (`CREATE DATABASE evalease;`). Tables are created automatically.

**Client**

| Variable | Description |
|---|---|
| `VITE_API_URL` | Backend URL (default `http://localhost:9000`) |

## 📡 API Reference

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/verify?email=` | Check an invited user |
| GET | `/api/centres` | All centres with rating summaries |
| GET | `/api/centres/:name` | One centre with its reviews |
| POST | `/api/reviews` | Submit a review |
| POST | `/api/reviews/:id/helpful` | Mark a review as helpful |
| GET | `/api/analytics?year=&department=` | Filtered centre comparison |
| GET | `/api/seed` | Add demo users and reviews |

## 📁 Project Structure

```
├── client/            # React + Vite frontend
│   └── src/
│       ├── components/
│       ├── pages/
│       ├── api.js
│       └── App.jsx
├── server/            # Express API
│   ├── index.js       # Routes and validation
│   ├── db.js          # MySQL / SQLite layer
│   └── seed.js        # Demo data
└── templates/         # Invitation email template
```

## ☁️ Deployment

**Backend (Render web service)**

| Setting | Value |
|---|---|
| Root Directory | `server` |
| Build Command | `npm install` |
| Start Command | `npm start` |

Then open `<backend-url>/api/seed` once.

**Frontend (Cloudflare Pages, connected to GitHub)**

| Setting | Value |
|---|---|
| Root directory | `client` |
| Build command | `npm run build` |
| Output directory | `dist` |
| Environment variable | `VITE_API_URL=<backend-url>` (no trailing slash) |

## 🚧 Limitations and Roadmap

This is a demo project. Do not use it with real personal data yet.

- [ ] Secure, expiring invite tokens (the current `?email=` link is not authentication)
- [ ] Login for the analytics page
- [ ] Protect or remove the `/api/seed` endpoint in production
- [ ] Hosted MySQL for permanent data (SQLite on free hosting may be wiped)
- [ ] Automated invitation emails
- [ ] Review moderation

## 👤 Author

**Ayush Upadhyay**, B.Tech Computer Science, Global Institute of Technology, Jaipur

<div align="center">

# RecruitFlow

**Recruitment management for admins, recruiters and candidates, all in one place.**

[![Live demo](https://img.shields.io/badge/Live%20demo-recruitflow--app.onrender.com-f97316?style=for-the-badge&logo=render&logoColor=white)](https://recruitflow-app.onrender.com)

![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-7-646CFF?logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-4-06B6D4?logo=tailwindcss&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-20%2B-339933?logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express-5-000000?logo=express&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-Atlas-47A248?logo=mongodb&logoColor=white)
![Render](https://img.shields.io/badge/Deployed%20on-Render-46E3B7?logo=render&logoColor=white)

![Admin dashboard](docs/screenshots/admin-dashboard.png)

</div>

## Contents

- [About this project](#about-this-project)
- [Try it](#try-it)
- [Features](#features)
- [What the admin can do](#what-the-admin-can-do)
- [Screenshots](#screenshots)
- [Tech stack](#tech-stack)
- [API reference](#api-reference)
- [Security](#security)
- [Project structure](#project-structure)
- [Run locally](#run-locally)
- [Deploy on Render](#deploy-on-render)
- [Author](#author)

## About this project

Hiring usually happens across emails, spreadsheets and phone calls, so nobody has the full picture. RecruitFlow puts the whole process in one place:

1. A **recruiter** finds a candidate by skill and sends a job offer.
2. The **candidate** accepts or declines it, or applies to a company directly.
3. An **admin** reviews applications and oversees every company, user and hire.
4. Every hire, resignation and termination is saved, so each person has a full job history.

**What I learned building it**

- Designing a REST API with **role-based access**: each route checks who is asking (admin, recruiter or candidate).
- Secure login with **JWT in httpOnly cookies**, **bcrypt** password hashing and **rate limiting** against brute-force attempts.
- Modelling related data in **MongoDB / Mongoose**: users, companies, offers, applications and history.
- Building a clean, reusable **React** UI: tables, side panels, status badges and confirmation dialogs shared across every page.
- **Deploying** a full-stack app on Render, with the backend serving the built React site so everything runs on one address.

## Try it

Open the **[live demo](https://recruitflow-app.onrender.com)** and use a demo account. The login page has one-click buttons for both.

| Role | Email | Password |
|---|---|---|
| Recruiter | `rahul.kapoor@recruit.com` | `Seeded@123` |
| Candidate | `priya.sharma@gmail.com` | `Seeded@123` |

> The demo runs on Render's free plan. If nobody has visited for about 15 minutes, the first load can take up to a minute while the server wakes up.

The admin account isn't shared publicly. See [What the admin can do](#what-the-admin-can-do).

## Features

**Recruiter**
- Find candidates by name, email or skill, filtered by *open to work* or *employed*
- Send job offers with required skills and a personal message
- Track sent offers and see the acceptance rate
- Review job applications for their company

**Candidate**
- Profile with skills, so recruiters can find you
- Browse companies and apply with a cover letter
- Accept or decline job offers; accepting one marks you as employed
- Resign from your current job, and see your full hiring and employment history

**Everyone**
- Clean, responsive interface that works on desktop and mobile
- Clear status badges, side panels for details, and a confirmation before important actions
- Search, status tabs and clickable summary numbers on every list
- Smooth page transitions and animations (turned off automatically for people who prefer reduced motion)

## What the admin can do

The admin is created automatically when the server first starts, from the `ADMIN_EMAIL` and `ADMIN_PASS` environment variables. The admin can:

| Area | Actions |
|---|---|
| **Dashboard** | Platform totals, applications waiting for review, hiring insights, recent hires and top hiring companies |
| **Users** | See every account, add recruiter accounts, activate or deactivate any user (deactivated users can't sign in) |
| **Companies** | Add and edit companies, activate or deactivate them, see their recruiters and employees, remove an employee |
| **Candidates** | Browse all candidates with their skills and employment status |
| **Requests** | See every job offer sent on the platform and its status |
| **Applications** | Accept or reject job applications, with an optional note to the candidate |
| **History** | Every hire, resignation and termination across all companies |

## Screenshots

| | |
|---|---|
| ![Login](docs/screenshots/login.png) | ![Candidate dashboard](docs/screenshots/candidate-dashboard.png) |
| **Login** with demo accounts | **Candidate** home |
| ![Candidates](docs/screenshots/candidates.png) | ![Applications](docs/screenshots/applications.png) |
| **Recruiter** finding candidates | **Admin** reviewing an application |

<p align="center"><img src="docs/screenshots/mobile.png" alt="Mobile view" width="260" /><br/><b>Mobile</b></p>

## Tech stack

| Layer | Tools |
|---|---|
| Frontend | React 18, Vite, Tailwind CSS 4, React Router, Axios, lucide-react, react-hot-toast |
| Backend | Node.js, Express 5, Mongoose, JSON Web Tokens, bcryptjs, express-rate-limit, cookie-parser, morgan |
| Database | MongoDB (Atlas in production) |
| Hosting | Render (one free web service serves both the website and the API) |

## API reference

Base URL: `/api/v1`. All routes except register and login need you to be signed in (the session is a JWT in an httpOnly cookie).

**Auth** · `/auth`

| Method | Route | Who | What it does |
|---|---|---|---|
| POST | `/auth/register` | Anyone | Create a candidate account |
| POST | `/auth/login` | Anyone | Sign in (sets the session cookie) |
| GET | `/auth/me` | Signed in | Current user's profile |
| GET | `/auth/verify` | Signed in | Check the session is valid |
| POST | `/auth/logout` | Signed in | Sign out (clears the cookie) |

**Users** · `/users`

| Method | Route | Who | What it does |
|---|---|---|---|
| GET | `/users` | Admin | List all users |
| GET | `/users/candidates` | Admin, Recruiter | List candidates |
| GET | `/users/:id` | Admin | One user's details |
| POST | `/users/recruiters` | Admin | Create a recruiter account |
| PATCH | `/users/:id/status` | Admin | Activate or deactivate a user |
| PATCH | `/users/profile/me` | Signed in | Update your own name and skills |

**Companies** · `/companies`

| Method | Route | Who | What it does |
|---|---|---|---|
| GET | `/companies` | Signed in | List companies |
| GET | `/companies/:id` | Admin, Recruiter | One company's details |
| POST | `/companies` | Admin | Create a company |
| PATCH | `/companies/:id` | Admin | Edit a company |
| PATCH | `/companies/:id/status` | Admin | Activate or deactivate a company |

**Recruitment requests (job offers)** · `/requests`

| Method | Route | Who | What it does |
|---|---|---|---|
| POST | `/requests` | Recruiter | Send a job offer to a candidate |
| GET | `/requests/sent/me` | Recruiter | Offers you've sent |
| GET | `/requests/received/me` | Candidate | Offers you've received |
| PATCH | `/requests/:id/respond` | Candidate | Accept or decline an offer |
| GET | `/requests` | Admin | All offers |

**Job applications** · `/job-applications`

| Method | Route | Who | What it does |
|---|---|---|---|
| POST | `/job-applications` | Candidate | Apply to a company |
| GET | `/job-applications/my` | Candidate | Your applications |
| GET | `/job-applications` | Admin, Recruiter | All applications |
| GET | `/job-applications/:id` | Signed in | One application |
| PATCH | `/job-applications/:id/review` | Admin, Recruiter | Accept or reject an application |

**Employment & history**

| Method | Route | Who | What it does |
|---|---|---|---|
| POST | `/employment/resign` | Candidate | Resign from your current job |
| POST | `/employment/fire` | Admin, Recruiter | End an employee's job |
| GET | `/employment/history` | Signed in | Resignations and terminations |
| GET | `/hiring-history/me` | Signed in | Your hires |
| GET | `/hiring-history` | Admin | All hires |

**Dashboards** · `/dashboard`

| Method | Route | Who |
|---|---|---|
| GET | `/dashboard/admin` | Admin |
| GET | `/dashboard/recruiter` | Recruiter |
| GET | `/dashboard/user` | Candidate |

Health check: `GET /health` returns `{ "status": "ok" }`.

## Security

- Passwords are hashed with **bcrypt**; they're never stored or returned in plain text.
- Sessions use a **JWT in an httpOnly, Secure, SameSite cookie**, so page scripts can't read it.
- **Role checks on every route**: a candidate can't call admin or recruiter endpoints.
- **Rate limiting** on the API, with stricter limits on sign-in to slow down password guessing.
- Deactivated accounts can't sign in.
- Secrets (database URL, JWT secret, admin login) live in environment variables, never in the code.

## Project structure

```
RecruitFlow/
├── backend/              Express API (also serves the built website in production)
│   ├── src/
│   │   ├── controllers/    route handlers
│   │   ├── models/         Mongoose schemas
│   │   ├── routes/         /api/v1/* routes
│   │   ├── middlewares/    sign-in and role checks
│   │   └── index.js        server setup
│   ├── seed.js           loads demo data
│   └── .env.example
├── frontend/             React app (Vite)
│   └── src/
│       ├── pages/          one file per screen
│       ├── components/     shared UI: tables, side panel, badges, forms…
│       └── services/api.js
├── docs/screenshots/
└── render.yaml           Render deployment config
```

## Run locally

You need Node 20+ and MongoDB running on `localhost:27017`.

```bash
# 1. Backend
cd backend
cp .env.example .env      # then edit the values
npm install
npm run seed              # optional: wipes the database and loads demo data
npm run dev               # http://localhost:8000

# 2. Frontend (in a new terminal)
cd frontend
npm install
npm run dev               # http://localhost:5173
```

Locally, the admin login is whatever you set as `ADMIN_EMAIL` and `ADMIN_PASS` in `backend/.env`.

## Deploy on Render

The backend serves the built website, so everything runs as **one free web service at one address**. You don't need to set any URLs, and login works in every browser.

1. Create a free **MongoDB Atlas** cluster. Copy its connection string and, under **Network Access**, allow `0.0.0.0/0`.
2. In Render, go to **New + → Blueprint** and pick this repo. Render reads `render.yaml`, which sets up one service on the **Free** plan.
3. Fill in `MONGO_URI`, `ADMIN_EMAIL` and `ADMIN_PASS`, then deploy.
4. Optional: to load the demo data into Atlas, run `npm run seed` in `backend/` with `MONGO_URI` set to your Atlas string. This wipes that database first.

## Author

Built by **Sandeep Kaur** · [GitHub @SandeepKaur84](https://github.com/SandeepKaur84)

If you found this project useful, consider giving it a ⭐

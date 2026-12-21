# RecruitFlow

**Live demo → [recruitflow-app.onrender.com](https://recruitflow-app.onrender.com)**

RecruitFlow is a recruitment management web app for three kinds of users:

- **Admins** manage companies, recruiters and users, review job applications, and see the full hiring history.
- **Recruiters** search candidates by skill and send them job offers.
- **Candidates** build a skills profile, apply to companies, and accept or decline offers.

![Admin dashboard](docs/screenshots/admin-dashboard.png)

## Try it

Open the [live demo](https://recruitflow-app.onrender.com) and use a demo account. The login page has one-click buttons for both.

| Role | Email | Password |
|---|---|---|
| Recruiter | `rahul.kapoor@recruit.com` | `Seeded@123` |
| Candidate | `priya.sharma@gmail.com` | `Seeded@123` |

> The demo runs on Render's free plan. If nobody has visited for about 15 minutes, the first load can take up to a minute while the server wakes up.

## Features

**Admin**
- Dashboard with platform totals, the applications waiting for review, hiring insights and top hiring companies
- Manage users: add recruiters, activate or deactivate accounts
- Manage companies, see their recruiters and employees, and remove an employee
- Review job applications and accept or reject them, with an optional note

**Recruiter**
- Find candidates by name, email or skill, filtered by open to work or employed
- Send job offers with required skills and a personal message
- Track sent requests and your acceptance rate

**Candidate**
- Profile with skills, so recruiters can find you
- Browse companies and apply with a cover letter
- Accept or decline job offers; accepting one marks you as employed
- Resign from your current job, and see your full hiring and employment history

**Everyone**
- Clean, responsive interface that works on desktop and mobile
- Clear status badges, side panels for details, and a confirmation before important actions
- Search, status tabs and clickable summary numbers on every list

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
| Backend | Node.js, Express 5, Mongoose, JWT in httpOnly cookies, bcrypt, express-rate-limit |
| Database | MongoDB (Atlas in production) |
| Hosting | Render (one free web service serves both the website and the API) |

## Project structure

```
RecruitFlow/
├── backend/            Express API (also serves the built website in production)
│   ├── src/
│   │   ├── controllers/  route handlers
│   │   ├── models/       Mongoose schemas
│   │   ├── routes/       /api/v1/* routes
│   │   └── middlewares/  auth and role checks
│   └── seed.js         loads demo data
├── frontend/           React app (Vite)
│   └── src/
│       ├── pages/        one file per screen
│       └── components/   shared UI: tables, side panel, badges, forms…
├── docs/screenshots/
└── render.yaml         Render deployment config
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

Built by **Sandeep Kaur** · [GitHub](https://github.com/SandeepKaur84)

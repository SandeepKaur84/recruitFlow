<div align="center">

# RecruitFlow

**Recruitment management for admins, recruiters and candidates.**

[![Live demo](https://img.shields.io/badge/Live%20demo-recruitflow--app.onrender.com-f97316?style=for-the-badge&logo=render&logoColor=white)](https://recruitflow-app.onrender.com)

![React](https://img.shields.io/badge/React-61DAFB?logo=react&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-339933?logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express-000000?logo=express&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-47A248?logo=mongodb&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-06B6D4?logo=tailwindcss&logoColor=white)

![Admin dashboard](docs/screenshots/admin-dashboard.png)

</div>

## About

RecruitFlow brings the whole hiring process into one place. Recruiters find candidates and send job offers, candidates apply and respond, and admins manage everything.

## Try it

Open the **[live demo](https://recruitflow-app.onrender.com)** and sign in with a demo account:

| Role | Email | Password |
|---|---|---|
| Recruiter | `rahul.kapoor@recruit.com` | `Seeded@123` |
| Candidate | `priya.sharma@gmail.com` | `Seeded@123` |

> Free hosting: the first load can take up to a minute if the site has been idle.

## Features

- **Admin:** manage users, recruiters and companies; review applications; see all hiring history
- **Recruiter:** search candidates by skill and send job offers
- **Candidate:** build a skills profile, apply to companies, accept or decline offers
- Clean, responsive design that works on mobile

## Screenshots

| | |
|---|---|
| ![Login](docs/screenshots/login.png) | ![Candidate dashboard](docs/screenshots/candidate-dashboard.png) |
| ![Candidates](docs/screenshots/candidates.png) | ![Applications](docs/screenshots/applications.png) |

## Tech stack

React · Vite · Tailwind CSS · Node.js · Express · MongoDB · JWT · Render

## Run locally

```bash
# backend
cd backend && cp .env.example .env && npm install && npm run seed && npm run dev

# frontend (new terminal)
cd frontend && npm install && npm run dev
```

Then open http://localhost:5173

## Author

**Sandeep Kaur** · [GitHub](https://github.com/SandeepKaur84)

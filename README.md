# RecruitFlow

A recruitment management platform with three roles:

- **Admin**: manages companies, recruiters and users, reviews job applications, and sees the full hiring history
- **Recruiter**: searches candidates and sends them recruitment requests
- **Candidate (user)**: lists their skills, applies to companies, and accepts or rejects recruiter requests

**Stack:** React 18 + Vite + Tailwind · Node.js + Express 5 · MongoDB (Mongoose) · JWT auth in httpOnly cookies

## Run locally

Requires Node 20+ and MongoDB running on `localhost:27017`.

```bash
# backend
cd backend
cp .env.example .env      # then edit the values
npm install
npm run seed              # optional: wipes the DB and loads demo data
npm run dev               # http://localhost:8000

# frontend (new terminal)
cd frontend
npm install
npm run dev               # http://localhost:5173
```

### Demo accounts (after `npm run seed`)

| Role | Email | Password |
|---|---|---|
| Admin | value of `ADMIN_EMAIL` | value of `ADMIN_PASS` |
| Recruiter | rahul.kapoor@recruit.com | `Seeded@123` |
| Candidate | priya.sharma@gmail.com | `Seeded@123` |

## Deploy on Render

The backend serves the built website, so everything runs as **one free web service at one address**.
You don't need to set any URLs, and login cookies work in every browser.

1. Create a free **MongoDB Atlas** cluster. Copy its connection string (`mongodb+srv://...`) and, under **Network Access**, allow `0.0.0.0/0`.
2. In Render, go to **New + → Blueprint** and pick this repo. Render reads `render.yaml`, which defines one service on the **Free** plan.
3. Fill in `MONGO_URI`, `ADMIN_EMAIL` and `ADMIN_PASS`, then deploy.
4. Open the service's URL. The website and the API (`/api/v1`) are both there.
5. Optional, to load demo data into Atlas: run this once from your machine:
   `cd backend && MONGO_URI="<atlas-uri>" npm run seed` (this wipes that database first)

Note: free Render services sleep after about 15 minutes idle, so the first visit afterwards takes up to a minute.

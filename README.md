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

1. Create a free **MongoDB Atlas** cluster. Copy its connection string and, under Network Access, allow `0.0.0.0/0`.
2. In Render, go to **New + → Blueprint**, choose this repo, and Render reads `render.yaml`.
3. Fill in the environment variables:
   - `recruitflow-api`: `MONGO_URI`, `ADMIN_EMAIL`, `ADMIN_PASS`, `CLIENT_URL` = the static site URL (e.g. `https://recruitflow-web.onrender.com`)
   - `recruitflow-web`: `VITE_API_URL` = the API URL + `/api/v1` (e.g. `https://recruitflow-api.onrender.com/api/v1`)
4. To load demo data into Atlas, run this once from your machine:
   `cd backend && MONGO_URI="<atlas-uri>" npm run seed`

# CampusHub — Deployment Guide

CampusHub separates the React SPA (`campushub/frontend`) and Express REST API (`campushub/backend`) so both can deploy cleanly to cloud hosting with MongoDB Atlas.

## 1. Database Setup (MongoDB Atlas)

1. Create a free **M0** cluster in MongoDB Atlas.
2. Create a database user with read/write permissions.
3. Under **Network Access**, allow cloud hosting access (e.g., `0.0.0.0/0` for serverless/Render deployments).
4. Copy the connection string (`mongodb+srv://...`) and append database name `campushub`.
5. Optional: Run the idempotent seeder from `campushub/backend`:
   ```bash
   npm run seed
   ```

## 2. Backend Deployment (Vercel Functions or Render)

### Option A: Vercel Functions (Root Directory: `campushub/backend`)
- Entrypoint: `api/index.js` + `vercel.json` rewrite.
- Required Environment Variables:
  - `NODE_ENV=production`
  - `MONGODB_URI=<atlas-connection-string>`
  - `JWT_SECRET=<long-random-secret>`
  - `JWT_EXPIRES_IN=7d`
  - `CLIENT_ORIGIN=https://<your-frontend-domain>.vercel.app`

### Option B: Render Web Service & Full-Stack Blueprint
- Single backend blueprint: `campushub/backend/render.yaml`.
- Full-stack Docker + Static Render blueprint: `campushub/render.yaml` (`campushub-backend` via Docker `campushub/backend/Dockerfile` + `campushub-frontend` static Vite build with SPA rewrite).
- Health Check Path: `/api/health`

### Option C: Local Docker Compose (Full Stack + MongoDB)
```bash
cd campushub
docker compose up --build
```
Starts MongoDB (`27017`), Express API (`5000`), and Nginx-served React frontend (`5173`).

## 3. Frontend Deployment (Vercel — Root Directory: `campushub/frontend`)

- Framework Preset: `Vite`
- Build Command: `npm run build`
- Output Directory: `dist`
- SPA Routing: Handled by `campushub/frontend/vercel.json` (`/(.*) -> /index.html`)
- Environment Variable:
  - `VITE_API_BASE_URL=https://<your-backend-domain>`

## 4. Verification Checklist

1. `GET https://<backend-url>/api/health` returns `200` with `"database": "connected"`.
2. Opening the frontend URL renders `/login` without console or routing errors.
3. Registering or logging in returns a valid JWT and loads `/dashboard`.
4. Creating/updating/deleting records persists across page reloads.

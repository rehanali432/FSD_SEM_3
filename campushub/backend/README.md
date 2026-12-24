# CampusHub Backend API

Express.js + Mongoose REST API for **CampusHub — Student Academic Management System**.

## Local Setup

1. Install dependencies:
   ```bash
   npm install
   ```
2. Create a local environment file from `.env.example`:
   ```bash
   cp .env.example .env
   ```
   Fill in `MONGODB_URI` and a secure `JWT_SECRET`.
3. Seed sample semester data (optional):
   ```bash
   npm run seed
   ```
4. Start the development server:
   ```bash
   npm run dev
   ```
5. Run automated integration tests:
   ```bash
   npm test
   ```

## Folder Layout

- `src/config/` — Environment validation and cached MongoDB connection
- `src/models/` — Mongoose schemas (`User`, `Course`, `Assignment`, `Submission`, `Task`, `StudyResource`)
- `src/middleware/` — JWT verification, admin role guard, validation, error handler
- `src/validators/` — Express-validator request rules
- `src/controllers/` — Endpoint handlers
- `src/routes/` — Express routers mounted under `/api`
- `src/utils/` — JWT helpers, pagination/query helpers, seed script
- `tests/` — API integration tests using `node:test` and `supertest`

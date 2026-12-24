# Experiment 15: API Testing and Production Cloud Deployment

## Objective
To systematically verify REST API endpoints (using automated Supertest suites and Postman collections) and deploy a decoupled MERN application to production with environment variables, CORS allowlists, SPA fallback rewrites, and a `/api/health` endpoint.

## Technologies Used
- Node.js `node:test` + `supertest`
- Postman Collection v2.1 ([campushub.postman_collection.json](../../docs/campushub.postman_collection.json))
- Vercel (Frontend & Serverless API) / Render / MongoDB Atlas

## Procedure
1. **Automated API Testing:**
   ```bash
   cd campushub/backend
   npm test
   ```
2. **Manual Postman Testing:** Import `docs/campushub.postman_collection.json`, set `baseUrl`, test `/api/health`, `/api/auth/register`, `/api/auth/login`, `/api/courses`, `/api/assignments`, and `/api/tasks`.
3. **Production Deployment:** Follow [docs/DEPLOYMENT.md](../../docs/DEPLOYMENT.md) to deploy the backend with `MONGODB_URI`, `JWT_SECRET`, and `CLIENT_ORIGIN`, and the frontend with `VITE_API_BASE_URL` and `vercel.json` SPA rewrites.

## Expected Output
- All backend integration tests pass (`7/7`).
- Production `/api/health` returns `200 OK` with `"database": "connected"`.
- Live frontend deep links (`/courses`, `/assignments`, `/profile`) load without `404` errors.

## Verification Instructions
Run `npm test` in `campushub/backend` and `npm run build` in `campushub/frontend`, then verify the live deployed URLs listed in the root `README.md`.

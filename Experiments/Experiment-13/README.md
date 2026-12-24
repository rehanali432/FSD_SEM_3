# Experiment 13: Full-Stack MERN CRUD Integration

## Objective
To connect a React frontend (`Axios` + `useEffect` + controlled state) to an Express.js REST API backed by MongoDB & Mongoose schemas for persistent CRUD operations with search, filtering, sorting, and pagination.

## Technologies Used
- MongoDB & Mongoose (`Schema`, `ObjectId` references, compound indexes)
- Express.js 5 (`Router`, `express-validator`, error middleware)
- React 19 + Axios

## Implementation Links
- Mongoose Schemas: [Course.js](../../campushub/backend/src/models/Course.js), [Assignment.js](../../campushub/backend/src/models/Assignment.js)
- Express Controller & Routes: [courseController.js](../../campushub/backend/src/controllers/courseController.js), [courseRoutes.js](../../campushub/backend/src/routes/courseRoutes.js)
- React Integration: [services.js](../../campushub/frontend/src/api/services.js), [CoursesPage.jsx](../../campushub/frontend/src/pages/CoursesPage.jsx)

## Procedure
1. Configure `campushub/backend/.env` with `MONGODB_URI` and `JWT_SECRET`.
2. Start backend (`npm run dev` in `campushub/backend`) and frontend (`npm run dev` in `campushub/frontend`).
3. Create, search, edit, and delete a course from `/courses` and reload the browser to confirm MongoDB persistence.

## Expected Output
- `POST /api/courses` returns `201 Created` and adds the course row to the table.
- `GET /api/courses?search=...&semester=...` filters records dynamically.
- Reloading the page retains persisted documents from MongoDB.

## Verification Instructions
Run `npm test` inside `campushub/backend` to execute automated Mongoose + Express integration tests (`tests/academic.test.js`).

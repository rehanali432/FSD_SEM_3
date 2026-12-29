# Experiment 16 (25VA351 Exp 11): Dockerize Node.js + MongoDB Application

## Objective
To containerize the Express + Mongoose Student REST API (`Assignment-2-student-crud-api`) with a `Dockerfile` and orchestrate both Node.js and MongoDB containers locally using `docker-compose.yml`.

## Technologies Used
- Docker & Docker Compose
- Node.js 22 (`node:22-alpine`)
- MongoDB 7 (`mongo:7`)

## Files Created
- [Dockerfile](../../FSD-ASSIGNMENTS/MERN-Workbook/Assignment-2-student-crud-api/Dockerfile)
- [.dockerignore](../../FSD-ASSIGNMENTS/MERN-Workbook/Assignment-2-student-crud-api/.dockerignore)
- [docker-compose.yml](../../FSD-ASSIGNMENTS/MERN-Workbook/Assignment-2-student-crud-api/docker-compose.yml)

## Procedure (Run Locally with Docker Desktop)

### Option A: Single Image Build & Run (with external/host MongoDB)
```bash
cd FSD-ASSIGNMENTS/MERN-Workbook/Assignment-2-student-crud-api
docker build -t student-crud-api .
docker run --rm -p 5000:5000 -e MONGODB_URI=mongodb://host.docker.internal:27017/StudentDB student-crud-api
```

### Option B: Multi-Container Node.js + MongoDB Stack
```bash
cd FSD-ASSIGNMENTS/MERN-Workbook/Assignment-2-student-crud-api
docker compose up --build
```
Test the containerized API:
```bash
curl http://localhost:5000/students
```
Stop containers cleanly:
```bash
docker compose down
```

## Expected Output
- `docker build` builds a lightweight Alpine Node.js image cleanly.
- `docker compose up --build` starts `mongo:7` on port `27017` and `api` on port `5000`, logging `MongoDB Connected` and `API running on http://localhost:5000`.

## Verification Note
Docker CLI is not installed in this environment, so `docker build` / `docker compose up` must be executed locally where Docker Desktop is running.

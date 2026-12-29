# Assignment 2 — RESTful API with Express and MongoDB (CRUD)

## Objective
Develop REST API endpoints to create, read, update, and delete student records in MongoDB (`StudentDB`) using Express.js and Mongoose.

## Endpoints
- `POST /students` — Add a student
- `GET /students` — Get all students
- `GET /students/:id` — Get one student by MongoDB ID
- `PUT /students/:id` — Update a student
- `DELETE /students/:id` — Delete a student

## Execution & Testing
```bash
npm install
node server.js
```
Run automated CRUD integration tests:
```bash
npm test
```

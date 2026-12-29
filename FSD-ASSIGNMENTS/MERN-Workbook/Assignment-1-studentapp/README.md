# Assignment 1 — Student Registration Form (Express, MongoDB & Mongoose)

## Objective
Create a web form that accepts student details (`Name`, `Email`, `Roll Number`) and stores them in MongoDB (`StudentDB`) using Express.js and Mongoose.

## Technologies Used
- Express.js
- MongoDB & Mongoose
- HTML5 + CSS3

## Setup & Execution
```bash
npm install
# Optional: set MONGODB_URI in .env (defaults to mongodb://127.0.0.1:27017/StudentDB)
node server.js
```
Open http://localhost:5000 in your browser, submit the form, and inspect stored records at http://localhost:5000/students.

## Verification
```bash
npm test
```
Runs `node --test` + `supertest` + `mongodb-memory-server` to verify static form serving and `POST /add-student` MongoDB persistence.

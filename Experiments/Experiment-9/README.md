# Experiment 9: Express & MongoDB REST API (`/students`) + HTML5/CSS3 Layout

## Part A — 25VA351 Syllabus: Express + MongoDB REST API (`student-rest-api/`)
- **Objective:** Implement `POST /students`, `GET /students`, `PUT /students/:id`, and `DELETE /students/:id` backed by MongoDB & Mongoose.
- **Source Code:** [student-rest-api/server.js](./student-rest-api/server.js)
- **Run & Test:**
  ```bash
  cd student-rest-api
  npm install
  npm test
  node server.js
  ```

---

## Part B — HTML5 Semantics and Responsive CSS3 Layout

## Objective
To structure an accessible academic timetable and course overview page using semantic HTML5 elements (`header`, `main`, `section`, `article`, `table`, `footer`) and style it cleanly with CSS3 Flexbox, CSS Grid, custom properties, and responsive media queries.

## Technologies Used
- HTML5
- CSS3 (Variables, Grid, Flexbox, Media Queries)

## Source Code
- [index.html](./index.html)
- [styles.css](./styles.css)

## Procedure
1. Open [index.html](./index.html) directly in any modern browser (or serve via VS Code Live Server).
2. Resize the browser window between desktop (`> 768px`) and mobile (`< 768px`) widths.

## Expected Output
- Semantic header, two-column subject grid collapsing cleanly to a single column on narrow viewports, and an accessible weekly timetable table.

## Verification Instructions
Open `index.html` in Chrome/Edge DevTools device toolbar and verify there is no horizontal overflow at `375px` width.

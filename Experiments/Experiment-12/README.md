# Experiment 12: MySQL and Relational SQL CRUD Operations

## Objective
To design normalized relational database tables with primary/foreign keys and perform SQL CRUD (`INSERT`, `SELECT`, `UPDATE`, `DELETE`), filtering, `JOIN`, and aggregation queries in MySQL, kept distinct from the primary MongoDB MERN application.

## Technologies Used
- MySQL 8.x / SQL

## Source Code
- [student_academic.sql](./student_academic.sql)

## Procedure
1. Ensure MySQL Server (`mysql` CLI or MySQL Workbench) is running locally.
2. Execute the SQL script:
   ```bash
   mysql -u root -p < student_academic.sql
   ```
3. Inspect the table rows, joined query output, and credit totals returned by the queries.

## Expected Output
- Creates database `fsd_college_lab` with `students`, `courses`, and `enrollments` tables.
- Inserts sample student/course records, runs `INNER JOIN` and `GROUP BY` summaries, updates a student semester, and deletes a dropped enrollment cleanly.

## Verification Instructions
Run `mysql -u root -p < Experiments/Experiment-12/student_academic.sql` on any MySQL 8.0+ installation. (Not pre-executed in this repo environment because `mysql` server is not installed on the local machine.)

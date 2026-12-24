-- Experiment 12: MySQL & SQL CRUD Operations

CREATE DATABASE IF NOT EXISTS fsd_college_lab;
USE fsd_college_lab;

-- Clean reset for repeatable lab execution
DROP TABLE IF EXISTS enrollments;
DROP TABLE IF EXISTS courses;
DROP TABLE IF EXISTS students;

-- 1. CREATE TABLES
CREATE TABLE students (
  student_id INT AUTO_INCREMENT PRIMARY KEY,
  roll_number VARCHAR(20) NOT NULL UNIQUE,
  full_name VARCHAR(80) NOT NULL,
  email VARCHAR(120) NOT NULL UNIQUE,
  department VARCHAR(60) NOT NULL DEFAULT 'CSE',
  semester TINYINT NOT NULL CHECK (semester BETWEEN 1 AND 8),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE courses (
  course_id INT AUTO_INCREMENT PRIMARY KEY,
  course_code VARCHAR(20) NOT NULL UNIQUE,
  title VARCHAR(120) NOT NULL,
  credits TINYINT NOT NULL CHECK (credits BETWEEN 1 AND 6)
);

CREATE TABLE enrollments (
  enrollment_id INT AUTO_INCREMENT PRIMARY KEY,
  student_id INT NOT NULL,
  course_id INT NOT NULL,
  grade VARCHAR(4) DEFAULT NULL,
  enrolled_on DATE NOT NULL,
  CONSTRAINT fk_enroll_student FOREIGN KEY (student_id) REFERENCES students(student_id) ON DELETE CASCADE,
  CONSTRAINT fk_enroll_course FOREIGN KEY (course_id) REFERENCES courses(course_id) ON DELETE CASCADE,
  UNIQUE KEY uq_student_course (student_id, course_id)
);

-- 2. INSERT (CREATE)
INSERT INTO students (roll_number, full_name, email, department, semester)
VALUES
  ('25CSE101', 'Aarav Sharma', 'aarav@college.edu', 'CSE', 3),
  ('25CSE102', 'Priya Verma', 'priya@college.edu', 'CSE', 3),
  ('25ECE204', 'Rohan Mehta', 'rohan@college.edu', 'ECE', 5);

INSERT INTO courses (course_code, title, credits)
VALUES
  ('KCS-301', 'Data Structures', 4),
  ('KFS-302', 'Full Stack Development', 4),
  ('KCS-303', 'Computer Organization', 3);

INSERT INTO enrollments (student_id, course_id, grade, enrolled_on)
VALUES
  (1, 1, 'A', '2026-08-01'),
  (1, 2, 'A+', '2026-08-01'),
  (2, 1, 'B+', '2026-08-02'),
  (3, 3, NULL, '2026-08-02');

-- 3. SELECT (READ + JOIN + AGGREGATION)
SELECT
  s.roll_number,
  s.full_name,
  c.course_code,
  c.title,
  e.grade
FROM enrollments e
INNER JOIN students s ON e.student_id = s.student_id
INNER JOIN courses c ON e.course_id = c.course_id
ORDER BY s.roll_number, c.course_code;

SELECT
  s.full_name,
  COUNT(e.enrollment_id) AS enrolled_courses,
  COALESCE(SUM(c.credits), 0) AS total_credits
FROM students s
LEFT JOIN enrollments e ON s.student_id = e.student_id
LEFT JOIN courses c ON e.course_id = c.course_id
GROUP BY s.student_id, s.full_name;

-- 4. UPDATE
UPDATE enrollments
SET grade = 'A'
WHERE student_id = 3 AND course_id = 3;

UPDATE students
SET semester = 4
WHERE roll_number = '25CSE101';

-- 5. DELETE
DELETE FROM enrollments
WHERE student_id = 2 AND course_id = 1;

-- Verify final state
SELECT * FROM students;
SELECT * FROM enrollments;

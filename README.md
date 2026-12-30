# CampusHub — Student Academic Management System & FSD Coursework

**Full Stack Development (Semester 3) Repository (`rehanali432/FSD_SEM_3`)**

CampusHub is a complete **MERN stack** (MongoDB, Express.js, React, Node.js) academic workspace built alongside preserved semester practicals, assignments, classwork, and 15 structured Full Stack Development experiments.

---

## Live Deployment URLs

- **Frontend Web App (Vercel):** https://campushub-web-dun.vercel.app
- **Backend REST API (Vercel):** https://campushub-api-six.vercel.app
- **Backend Health Check (Verified `200 OK`, MongoDB Atlas connected):** https://campushub-api-six.vercel.app/api/health

---

## Project Overview

College students typically juggle assignments across classroom portals, syllabus PDFs across folders, personal revision checklists in separate to-do apps, and study links across browser bookmarks. **CampusHub** brings those academic workflows into a single editorial-style workspace designed specifically for student productivity and instructor review.

### Problem Statement

Students lack a lightweight, unified system that connects enrolled semester courses, upcoming assignment deadlines, work submissions, personal study tasks, and subject-wise notes without the clutter of heavy institutional ERPs.

### Objectives

1. Provide secure student and administrator authentication using hashed passwords and JSON Web Tokens.
2. Centralize courses, assignment deadlines, student submissions, grading feedback, personal tasks, and study notes in MongoDB.
3. Offer fast search, filtering, sorting, and pagination across all academic records.
4. Demonstrate practical MERN architecture, RESTful validation, error handling, automated API testing, and cloud deployment while preserving all earlier FSD coursework.

---

## Features

- **Authentication & Authorization:** Student registration, login, JWT Bearer session persistence, role-based admin access, password change, and profile management.
- **Academic Today Dashboard:** Asymmetric agenda timeline grouping **Overdue**, **Due Within 48 Hours**, and **Upcoming Deadlines**, paired with a semester course ledger, inline quick study tasks, and pinned notes.
- **Courses & Syllabi Management:** Full CRUD for personal courses, shared campus catalog browsing, color markers, search, semester filters, and a dedicated Course Detail workspace (`/courses/:id`).
- **Assignments & Submission Drawer:** Filterable ledger (`Pending`, `Due Soon`, `Overdue`, `Submitted`, `Graded`), sorting, and a slide-over submission panel for posting solution summaries and links or viewing instructor scores/feedback.
- **Study Task Planner:** Inline quick task composer, course tagging, priority levels, one-click completion toggle, editing, and delete confirmation dialogs.
- **Notes & Study Library:** Two-pane reader and editor supporting lecture notes, cheat sheets, reference links, past papers, tags, and pinning.
- **Admin Console (`/admin`):** Submissions grading queue with score/feedback evaluation, shared catalog publishing, and user access management.
- **UX States & Responsive Navigation:** Loading indicators, helpful empty states, clear form validation/errors, toast notifications, confirmation modals, and collapsible mobile navigation drawer.

---

## Technology Stack

| Layer | Technologies |
|---|---|
| **Frontend** | React 19, React Router v7, Axios, Context API, Vite 8, CSS3 Custom Properties, Lucide React |
| **Backend** | Node.js, Express.js 5, `express-validator`, `bcryptjs`, `jsonwebtoken`, Helmet, CORS, Morgan |
| **Database** | MongoDB + Mongoose ODM (Primary MERN App); MySQL / SQL CRUD covered separately in `Experiments/Experiment-12` |
| **Testing** | Node.js built-in test runner (`node:test`), Supertest, `mongodb-memory-server`, ESLint, Postman Collection |
| **Deployment** | Vercel (Frontend SPA + Backend Serverless API), Render blueprint (`render.yaml`), MongoDB Atlas |

---

## Architecture

CampusHub follows a clean, decoupled client-server REST architecture documented in [docs/ARCHITECTURE.md](./docs/ARCHITECTURE.md) and [docs/DATABASE_SCHEMA.md](./docs/DATABASE_SCHEMA.md).

```text
React 19 SPA (campushub/frontend)
   │  HTTPS + Bearer JWT (Axios)
   ▼
Express 5 REST API (campushub/backend)
   │  Routes -> Validators -> Auth/Role Middleware -> Controllers
   ▼
MongoDB via Mongoose ODM
   └─ Collections: users, courses, assignments, submissions, tasks, studyresources
```

---

## Repository Structure

```text
FSD/
├── campushub/
│   ├── backend/                 # Express 5 + Mongoose REST API & tests
│   └── frontend/                # React 19 + Vite SPA
├── docs/
│   ├── ARCHITECTURE.md          # System architecture & folder boundaries
│   ├── DATABASE_SCHEMA.md       # ER diagram, schemas, & indexes
│   ├── API_REFERENCE.md         # REST endpoint documentation
│   ├── DEPLOYMENT.md            # Atlas, Vercel, and Render instructions
│   └── campushub.postman_collection.json
├── Experiments/                 # Preserved Exp 1-3, 5-8 + Exp 4 & 9-15
├── Class.work/                  # Preserved Node.js & Express classwork
├── Express HTML/                # Preserved Express static HTML exercise
├── Express React/               # Preserved Product Management practice app
├── FSD-ASSIGNMENTS/             # Preserved Assignments 2-5, Product API & MERN-Workbook (1-4)
├── FSD-TEST/                    # Preserved semester lab tests
├── HTTP Module/                 # Preserved Node core HTTP exercises
├── Product Rest Api/            # Preserved Product REST demo
└── rest API/                    # Preserved Express REST API demo
```

See [Experiments/README.md](./Experiments/README.md) for the complete index of all 15 practical experiments (including MySQL CRUD in `Experiment-12`).

---

## Screenshots

### Sign In
![CampusHub Login](./docs/screenshots/login.png)

### Student Today Dashboard & Weekly Agenda
![CampusHub Dashboard](./docs/screenshots/dashboard.png)

### Courses & Syllabi Directory
![CampusHub Courses](./docs/screenshots/courses.png)

### Assignments Ledger & Submission Drawer
![CampusHub Assignments Drawer](./docs/screenshots/assignments-drawer.png)

### Study Notes & Resource Library
![CampusHub Study Notes](./docs/screenshots/study-notes.png)

### Admin Console & Submission Grading
![CampusHub Admin Console](./docs/screenshots/admin-console.png)

---

## Installation & Local Development Setup

### Prerequisites
- Node.js `v20+` (verified on `v24.14.0`) and `npm`
- A MongoDB Atlas URI (or local MongoDB instance)

### 1. Clone and Install Dependencies

```bash
git clone https://github.com/rehanali432/FSD_SEM_3.git
cd FSD_SEM_3
npm run install:all
```

*(Or install individually inside `campushub/backend` and `campushub/frontend`.)*

### 2. Environment Variable Configuration

**Backend (`campushub/backend/.env`):** copy from `campushub/backend/.env.example`

```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb+srv://<username>:<password>@cluster0.mongodb.net/campushub?retryWrites=true&w=majority
JWT_SECRET=your_random_secret_string
JWT_EXPIRES_IN=7d
CLIENT_ORIGIN=http://localhost:5173
```

**Frontend (`campushub/frontend/.env`):** copy from `campushub/frontend/.env.example`

```env
# Leave blank locally to use the Vite dev proxy to http://localhost:5000
VITE_API_BASE_URL=
```

### 3. Database Setup & Sample Seed Data

Once `MONGODB_URI` is configured in `campushub/backend/.env`, optionally seed sample courses, assignments, tasks, notes, and demo accounts:

```bash
cd campushub/backend
npm run seed
```

Seeded demo credentials (for testing):
- **Student:** `student@campushub.edu` / `Student@123`
- **Admin:** `admin@campushub.edu` / `Admin@123`

### 4. Run Backend & Frontend Locally

**Backend execution:**
```bash
cd campushub/backend
npm run dev
```
Runs on `http://localhost:5000` (`GET /api/health`).

**Frontend execution:**
```bash
cd campushub/frontend
npm run dev
```
Runs on `http://localhost:5173` (proxies `/api/*` to `http://localhost:5000`).

---

## API Documentation

- Full endpoint specification: [docs/API_REFERENCE.md](./docs/API_REFERENCE.md)
- Postman collection: [docs/campushub.postman_collection.json](./docs/campushub.postman_collection.json)
- Detailed backend module guide: [campushub/backend/README.md](./campushub/backend/README.md)
- Detailed frontend module guide: [campushub/frontend/README.md](./campushub/frontend/README.md)

---

## Testing Instructions

### Automated Backend Integration Tests

Uses Node's built-in test runner, Supertest, and `mongodb-memory-server` (requires no external MongoDB server):

```bash
cd campushub/backend
npm test
```

### Frontend Linting & Production Build Verification

```bash
cd campushub/frontend
npm run lint
npm run build
```

---

## Deployment Instructions

Complete step-by-step instructions for MongoDB Atlas, Vercel Functions / Render backend hosting, and Vercel Vite SPA hosting are in [docs/DEPLOYMENT.md](./docs/DEPLOYMENT.md).

---

## Future Improvements

- File attachment uploads via cloud object storage (e.g., Vercel Blob or S3) for PDF lab reports.
- Automated email/calendar deadline reminders (`ics` export).
- Semester CGPA/SGPA predictor integrated with graded assignment weights.

# CampusHub — System Architecture

## Overview

**CampusHub** is a student-oriented academic management system built on the **MERN stack** (MongoDB, Express.js, React, Node.js). It preserves all existing semester coursework inside this repository (`Class.work/`, `Experiments/`, `FSD-ASSIGNMENTS/`, `FSD-TEST/`, etc.) while organizing the production application cleanly under `campushub/`.

## High-Level Architecture

```text
+-------------------------------------------------------------------+
|                     React 19 Frontend (Vite)                      |
|   Pages: Dashboard, Courses, Assignments, Tasks, Notes, Admin     |
|   State: AuthContext, ToastContext, Axios Client + Interceptors   |
+---------------------------------+---------------------------------+
                                  | HTTPS / REST JSON (Bearer JWT)
                                  v
+-------------------------------------------------------------------+
|                   Express.js 5 REST API (Node.js)                 |
|  Routes -> Validators -> Auth/Role Middleware -> Controllers      |
|  Centralized Error Handler | Query/Pagination Helper | /api/health|
+---------------------------------+---------------------------------+
                                  | Mongoose ODM
                                  v
+-------------------------------------------------------------------+
|                    MongoDB (Atlas / Local)                        |
|  Collections: users, courses, assignments, submissions,           |
|               tasks, studyresources                               |
+-------------------------------------------------------------------+
```

## Design Principles

1. **Readable, Explainable Code:** Straightforward layered Express folders (`config`, `models`, `validators`, `middleware`, `controllers`, `routes`, `utils`) and modular React components without unnecessary enterprise abstractions.
2. **Clear Separation of Concerns:**
   - **Routes** map HTTP endpoints and attach middleware.
   - **Validators** enforce request shape before hitting business logic.
   - **Controllers** coordinate Mongoose models, authorization ownership checks, and consistent JSON responses.
   - **Middleware** centralizes JWT authentication, admin role guards, validation formatting, and error handling.
3. **Human-Centered Frontend UX:** Editorial academic workspace design built around chronological agendas, split assignment/submission drawers, grouped checklists, and two-pane note reading rather than repetitive dashboard cards.
4. **Deployment Portability:** `src/app.js` exports the configured Express app independently from `src/server.js` (HTTP listener) and `api/index.js` (serverless wrapper), allowing local Node execution, Render hosting, or Vercel Functions without code duplication.

## Directory Responsibilities

- `campushub/backend/` — Express REST API, Mongoose schemas, validation, JWT authentication, seed utility, and integration tests.
- `campushub/frontend/` — React SPA with React Router, Axios API client, Context state, and custom CSS design tokens.
- `Experiments/` — Standalone FSD lab practicals (`1`–`15`), keeping SQL/MySQL demonstrations separate from the primary MERN database layer.
- `docs/` — Architecture, schema, API documentation, Postman collection, and deployment guides.

# CampusHub — REST API Reference

Base URL (local): `http://localhost:5000/api`  
Base URL (production): `https://campushub-api-six.vercel.app/api`

All private routes require `Authorization: Bearer <token>`.

## Health

- `GET /api/health` — Returns server & MongoDB connection state (`200` when connected, `503` when degraded).

## Authentication & Profile (`/api/auth`)

| Method | Path | Auth | Description |
|---|---|---|---|
| `POST` | `/api/auth/register` | Public | Register a new `student` account (`name`, `email`, `password`, optional `rollNumber`, `department`, `semester`) |
| `POST` | `/api/auth/login` | Public | Authenticate user and return `{ token, user }` |
| `GET` | `/api/auth/me` | Bearer | Fetch current authenticated user profile |
| `PUT` | `/api/auth/profile` | Bearer | Update `name`, `rollNumber`, `department`, `semester`, `bio` |
| `PUT` | `/api/auth/password` | Bearer | Change password (`currentPassword`, `newPassword`) |

## Dashboard (`/api/dashboard`)

| Method | Path | Auth | Description |
|---|---|---|---|
| `GET` | `/api/dashboard` | Bearer | Returns `summary`, grouped `agenda` (`overdue`, `dueSoon`, `upcoming`), `courses`, open `tasks`, and pinned `resources` |

## Courses (`/api/courses`)

| Method | Path | Auth | Description |
|---|---|---|---|
| `GET` | `/api/courses` | Bearer | List accessible courses (`search`, `semester`, `scope`, `sort`, `page`, `limit`) |
| `GET` | `/api/courses/:id` | Bearer | Single course details + linked assignments, tasks, and notes |
| `POST` | `/api/courses` | Bearer | Create a course (`isSharedCatalog` honored for `admin` only) |
| `PUT` | `/api/courses/:id` | Owner/Admin | Update course details |
| `DELETE` | `/api/courses/:id` | Owner/Admin | Delete course and linked assignments |

## Assignments & Submissions (`/api/assignments`, `/api/submissions`)

| Method | Path | Auth | Description |
|---|---|---|---|
| `GET` | `/api/assignments` | Bearer | List assignments (`search`, `course`, `priority`, `status`, `sort`, `page`, `limit`) |
| `GET` | `/api/assignments/:id` | Bearer | Single assignment with `mySubmission` |
| `POST` | `/api/assignments` | Bearer | Create assignment under an accessible course |
| `PUT` | `/api/assignments/:id` | Owner/Admin | Edit assignment |
| `DELETE` | `/api/assignments/:id` | Owner/Admin | Delete assignment and its submissions |
| `POST` | `/api/assignments/:id/submit` | Bearer | Create or revise submission (`submissionText`, optional `attachmentUrl`) |
| `GET` | `/api/submissions/mine` | Bearer | View current user's submission history |
| `PATCH` | `/api/submissions/:id/grade` | Admin | Grade a submission (`score`, optional `feedback`) |

## Tasks (`/api/tasks`)

| Method | Path | Auth | Description |
|---|---|---|---|
| `GET` | `/api/tasks` | Bearer | Filter/sort user tasks (`completed`, `priority`, `course`, `search`, `page`, `limit`) |
| `POST` | `/api/tasks` | Bearer | Create study task |
| `PUT` | `/api/tasks/:id` | Owner | Edit study task |
| `PATCH` | `/api/tasks/:id/toggle` | Owner | Toggle completion status |
| `DELETE` | `/api/tasks/:id` | Owner | Delete study task |

## Notes & Study Resources (`/api/resources`)

| Method | Path | Auth | Description |
|---|---|---|---|
| `GET` | `/api/resources` | Bearer | Filter notes/links (`search`, `type`, `course`, `tag`, `pinned`, `page`, `limit`) |
| `POST` | `/api/resources` | Bearer | Create note/cheat sheet/link/paper |
| `PUT` | `/api/resources/:id` | Owner | Edit resource |
| `PATCH` | `/api/resources/:id/pin` | Owner | Toggle pin state |
| `DELETE` | `/api/resources/:id` | Owner | Delete resource |

## Administration (`/api/admin`)

| Method | Path | Auth | Description |
|---|---|---|---|
| `GET` | `/api/admin/overview` | Admin | Totals for users, courses, assignments, submissions, ungraded queue |
| `GET` | `/api/admin/users` | Admin | Search and paginate user accounts |
| `PATCH` | `/api/admin/users/:id` | Admin | Update user `role` or `isActive` (blocks self-modification) |
| `GET` | `/api/admin/submissions` | Admin | Filter submissions queue (`status`, `assignment`, `search`, `page`, `limit`) |

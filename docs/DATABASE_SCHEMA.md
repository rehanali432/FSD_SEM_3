# CampusHub — MongoDB Database Schema

CampusHub uses **MongoDB** with **Mongoose** schemas, explicit `ObjectId` references, validation constraints, timestamps, and indexes tailored for student queries (filtering by course, semester, deadline, status, and owner).

## Entity Relationship Diagram

```mermaid
erDiagram
    USER ||--o{ COURSE : creates
    USER ||--o{ ASSIGNMENT : publishes
    USER ||--o{ SUBMISSION : submits
    USER ||--o{ TASK : manages
    USER ||--o{ STUDYRESOURCE : authors
    COURSE ||--o{ ASSIGNMENT : contains
    COURSE ||--o{ TASK : optional_tag
    COURSE ||--o{ STUDYRESOURCE : organizes
    ASSIGNMENT ||--o{ SUBMISSION : receives
```

## Collections

### 1. `users` (`User`)
| Field | Type | Constraints | Purpose |
|---|---|---|---|
| `name` | String | required, trim, 2–80 chars | Display name |
| `email` | String | required, unique, lowercase, trim | Login identifier |
| `passwordHash` | String | required, `select: false` | bcryptjs hashed password |
| `role` | String | enum `["student", "admin"]`, default `"student"` | Role-based access control |
| `rollNumber` | String | trim, optional | Student academic ID |
| `department` | String | trim, default `"Computer Science"` | Academic department |
| `semester` | Number | min `1`, max `8`, default `3` | Current semester |
| `bio` | String | max `300` chars | Short academic bio |
| `isActive` | Boolean | default `true` | Admin account toggle |

### 2. `courses` (`Course`)
| Field | Type | Constraints | Purpose |
|---|---|---|---|
| `code` | String | required, uppercase, trim | Subject code (e.g. `KCS-301`) |
| `title` | String | required, trim | Subject name |
| `instructor` | String | required, trim | Faculty name |
| `credits` | Number | min `1`, max `6`, default `4` | Course credit weight |
| `semester` | Number | min `1`, max `8`, default `3` | Semester number |
| `colorTag` | String | palette token hex, default `"#14534D"` | Left-border visual marker |
| `syllabusSummary` | String | max `600` chars | Key topics summary |
| `isSharedCatalog` | Boolean | default `false` | Admin-published shared course |
| `createdBy` | ObjectId -> `User` | required, indexed | Owner / creator |

**Indexes:** `{ createdBy: 1, semester: 1 }`, `{ isSharedCatalog: 1, semester: 1 }`.

### 3. `assignments` (`Assignment`)
| Field | Type | Constraints | Purpose |
|---|---|---|---|
| `title` | String | required, trim | Assignment title |
| `description` | String | required, max `2000` chars | Instructions and scope |
| `course` | ObjectId -> `Course` | required, indexed | Linked course |
| `createdBy` | ObjectId -> `User` | required, indexed | Creator (`student` personal or `admin` catalog) |
| `dueDate` | Date | required, indexed | Deadline timestamp |
| `maxMarks` | Number | min `1`, max `1000`, default `100` | Maximum grade points |
| `priority` | String | enum `["low", "medium", "high"]`, default `"medium"` | Urgency tag |
| `resourceUrl` | String | optional | Prompt/starter doc URL |
| `isPublished` | Boolean | default `true` | Visibility toggle |

**Indexes:** `{ course: 1, dueDate: 1 }`, `{ createdBy: 1, dueDate: 1 }`.

### 4. `submissions` (`Submission`)
| Field | Type | Constraints | Purpose |
|---|---|---|---|
| `assignment` | ObjectId -> `Assignment` | required, indexed | Target assignment |
| `student` | ObjectId -> `User` | required, indexed | Submitting student |
| `submissionText` | String | required, max `4000` chars | Written response or notes |
| `attachmentUrl` | String | optional | GitHub/Drive/hosted deliverable link |
| `status` | String | enum `["submitted", "late", "graded"]` | Workflow state |
| `score` | Number | min `0`, optional | Graded score |
| `feedback` | String | max `1000` chars | Instructor review note |
| `gradedBy` | ObjectId -> `User` | optional | Reviewing admin |
| `submittedAt` | Date | default `Date.now` | Submission timestamp |

**Unique Compound Index:** `{ assignment: 1, student: 1 }` prevents duplicate submission records per student per assignment.

### 5. `tasks` (`Task`)
| Field | Type | Constraints | Purpose |
|---|---|---|---|
| `user` | ObjectId -> `User` | required, indexed | Owner |
| `course` | ObjectId -> `Course` | optional | Associated course |
| `title` | String | required, trim, max `160` chars | Study action item |
| `notes` | String | max `500` chars | Extra checklist details |
| `dueDate` | Date | optional, indexed | Target completion date |
| `priority` | String | enum `["low", "medium", "high"]`, default `"medium"` | Priority level |
| `completed` | Boolean | default `false`, indexed | Completion state |
| `completedAt` | Date | optional | Completion timestamp |

**Index:** `{ user: 1, completed: 1, dueDate: 1 }`.

### 6. `studyresources` (`StudyResource`)
| Field | Type | Constraints | Purpose |
|---|---|---|---|
| `user` | ObjectId -> `User` | required, indexed | Author |
| `course` | ObjectId -> `Course` | optional, indexed | Linked course |
| `title` | String | required, trim, max `160` chars | Note or resource title |
| `type` | String | enum `["note", "link", "cheatsheet", "paper"]`, default `"note"` | Resource format |
| `content` | String | max `8000` chars | Note body |
| `resourceUrl` | String | optional | External link |
| `tags` | `[String]` | max `8` normalized tags | Topic tags |
| `isPinned` | Boolean | default `false` | Dashboard/library pin flag |

**Index:** `{ user: 1, isPinned: -1, updatedAt: -1 }`.

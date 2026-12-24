import { after, before, beforeEach, describe, it } from "node:test";
import assert from "node:assert/strict";
import request from "supertest";
import app from "../src/app.js";
import User from "../src/models/User.js";
import { seedSampleData } from "../src/utils/seed.js";
import {
  clearTestDatabase,
  startTestDatabase,
  stopTestDatabase,
} from "./helpers/testDb.js";

async function registerStudent(overrides = {}) {
  const res = await request(app)
    .post("/api/auth/register")
    .send({
      name: overrides.name || "Test Student",
      email: overrides.email || "student@test.edu",
      password: overrides.password || "password123",
      semester: 3,
      ...overrides,
    });
  return res.body.data;
}

async function createAdminAndToken() {
  const admin = await User.create({
    name: "Admin Faculty",
    email: "admin@test.edu",
    passwordHash: await User.hashPassword("adminpass123"),
    role: "admin",
  });

  const loginRes = await request(app).post("/api/auth/login").send({
    email: admin.email,
    password: "adminpass123",
  });

  return { admin, token: loginRes.body.data.token };
}

describe("Academic APIs (Courses, Assignments, Submissions, Tasks, Resources, Admin)", () => {
  before(async () => {
    await startTestDatabase();
  });

  beforeEach(async () => {
    await clearTestDatabase();
  });

  after(async () => {
    await stopTestDatabase();
  });

  it("supports Course CRUD, search, filtering, and ownership enforcement", async () => {
    const studentA = await registerStudent({ email: "a@test.edu", name: "Student A" });
    const studentB = await registerStudent({ email: "b@test.edu", name: "Student B" });

    const created = await request(app)
      .post("/api/courses")
      .set("Authorization", `Bearer ${studentA.token}`)
      .send({
        code: "kcs-301",
        title: "Data Structures",
        instructor: "Prof. Verma",
        credits: 4,
        semester: 3,
        isSharedCatalog: true,
      });

    assert.equal(created.status, 201);
    assert.equal(created.body.data.course.code, "KCS-301");
    assert.equal(created.body.data.course.isSharedCatalog, false);

    const courseId = created.body.data.course._id;

    // Student B cannot see or edit Student A's personal course
    const otherList = await request(app)
      .get("/api/courses")
      .set("Authorization", `Bearer ${studentB.token}`);
    assert.equal(otherList.body.data.courses.length, 0);

    const forbiddenUpdate = await request(app)
      .put(`/api/courses/${courseId}`)
      .set("Authorization", `Bearer ${studentB.token}`)
      .send({
        code: "KCS-301",
        title: "Hacked",
        instructor: "Nobody",
      });
    assert.equal(forbiddenUpdate.status, 403);

    const searchMatch = await request(app)
      .get("/api/courses?search=Structures")
      .set("Authorization", `Bearer ${studentA.token}`);
    assert.equal(searchMatch.status, 200);
    assert.equal(searchMatch.body.data.courses.length, 1);

    const updated = await request(app)
      .put(`/api/courses/${courseId}`)
      .set("Authorization", `Bearer ${studentA.token}`)
      .send({
        code: "KCS-301",
        title: "Data Structures & Algorithms",
        instructor: "Prof. Verma",
        credits: 5,
      });
    assert.equal(updated.status, 200);
    assert.equal(updated.body.data.course.credits, 5);
  });

  it("handles Assignments, Student Submissions, Admin Grading, and Dashboard", async () => {
    const { token: adminToken } = await createAdminAndToken();
    const student = await registerStudent({ email: "learner@test.edu" });

    // Admin creates a shared catalog course and an assignment
    const courseRes = await request(app)
      .post("/api/courses")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({
        code: "KFS-302",
        title: "Full Stack Development",
        instructor: "Dr. Kulkarni",
        isSharedCatalog: true,
      });
    const courseId = courseRes.body.data.course._id;

    const tomorrow = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();
    const assignRes = await request(app)
      .post("/api/assignments")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({
        title: "Express REST API",
        description: "Build CRUD routes with validation",
        course: courseId,
        dueDate: tomorrow,
        maxMarks: 50,
        priority: "high",
      });
    assert.equal(assignRes.status, 201);
    const assignmentId = assignRes.body.data.assignment._id;

    // Student sees due_soon status and dashboard summary
    const dashBefore = await request(app)
      .get("/api/dashboard")
      .set("Authorization", `Bearer ${student.token}`);
    assert.equal(dashBefore.status, 200);
    assert.equal(dashBefore.body.data.summary.pendingAssignmentsCount, 1);
    assert.equal(dashBefore.body.data.agenda.dueSoon.length, 1);

    // Student submits work
    const submitRes = await request(app)
      .post(`/api/assignments/${assignmentId}/submit`)
      .set("Authorization", `Bearer ${student.token}`)
      .send({
        submissionText: "Implemented all Express controllers and tests.",
        attachmentUrl: "https://github.com/rehanali432/FSD_SEM_3",
      });
    assert.equal(submitRes.status, 201);
    const submissionId = submitRes.body.data.submission._id;
    assert.equal(submitRes.body.data.submission.status, "submitted");

    // Student cannot access admin endpoints
    const forbiddenAdmin = await request(app)
      .get("/api/admin/overview")
      .set("Authorization", `Bearer ${student.token}`);
    assert.equal(forbiddenAdmin.status, 403);

    // Admin inspects queue and grades submission
    const queueRes = await request(app)
      .get("/api/admin/submissions?status=pending_grade")
      .set("Authorization", `Bearer ${adminToken}`);
    assert.equal(queueRes.status, 200);
    assert.equal(queueRes.body.data.submissions.length, 1);

    const gradeRes = await request(app)
      .patch(`/api/submissions/${submissionId}/grade`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({
        score: 46,
        feedback: "Well-structured routes and clean validation.",
      });
    assert.equal(gradeRes.status, 200);
    assert.equal(gradeRes.body.data.submission.status, "graded");
    assert.equal(gradeRes.body.data.submission.score, 46);

    // Graded submission cannot be overwritten by student
    const overwriteRes = await request(app)
      .post(`/api/assignments/${assignmentId}/submit`)
      .set("Authorization", `Bearer ${student.token}`)
      .send({ submissionText: "Trying to edit after grade" });
    assert.equal(overwriteRes.status, 400);
  });

  it("supports Tasks and StudyResources CRUD with filtering", async () => {
    const student = await registerStudent({ email: "planner@test.edu" });

    const taskRes = await request(app)
      .post("/api/tasks")
      .set("Authorization", `Bearer ${student.token}`)
      .send({
        title: "Revise Mongoose indexes",
        priority: "high",
      });
    assert.equal(taskRes.status, 201);
    const taskId = taskRes.body.data.task._id;

    const toggleRes = await request(app)
      .patch(`/api/tasks/${taskId}/toggle`)
      .set("Authorization", `Bearer ${student.token}`);
    assert.equal(toggleRes.status, 200);
    assert.equal(toggleRes.body.data.task.completed, true);

    const noteRes = await request(app)
      .post("/api/resources")
      .set("Authorization", `Bearer ${student.token}`)
      .send({
        title: "JWT Auth Notes",
        type: "cheatsheet",
        content: "Always store password hashes with bcryptjs and verify tokens cleanly.",
        tags: ["JWT", "Auth", "jwt"],
        isPinned: true,
      });
    assert.equal(noteRes.status, 201);
    assert.deepEqual(noteRes.body.data.resource.tags, ["jwt", "auth"]);

    const filteredNotes = await request(app)
      .get("/api/resources?tag=auth&pinned=true")
      .set("Authorization", `Bearer ${student.token}`);
    assert.equal(filteredNotes.status, 200);
    assert.equal(filteredNotes.body.data.resources.length, 1);

    const delNote = await request(app)
      .delete(`/api/resources/${noteRes.body.data.resource._id}`)
      .set("Authorization", `Bearer ${student.token}`);
    assert.equal(delNote.status, 200);
  });

  it("seeds sample semester data idempotently for demo student and admin", async () => {
    const first = await seedSampleData();
    assert.equal(first.seeded, true);

    const second = await seedSampleData();
    assert.equal(second.seeded, false);

    const loginStudent = await request(app).post("/api/auth/login").send({
      email: "student@campushub.edu",
      password: "Student@123",
    });
    assert.equal(loginStudent.status, 200);

    const dash = await request(app)
      .get("/api/dashboard")
      .set("Authorization", `Bearer ${loginStudent.body.data.token}`);
    assert.equal(dash.status, 200);
    assert.equal(dash.body.data.courses.length, 4);
  });
});

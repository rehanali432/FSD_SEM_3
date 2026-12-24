import { after, before, beforeEach, describe, it } from "node:test";
import assert from "node:assert/strict";
import request from "supertest";
import app from "../src/app.js";
import {
  clearTestDatabase,
  startTestDatabase,
  stopTestDatabase,
} from "./helpers/testDb.js";

describe("Health and Auth API", () => {
  before(async () => {
    await startTestDatabase();
  });

  beforeEach(async () => {
    await clearTestDatabase();
  });

  after(async () => {
    await stopTestDatabase();
  });

  it("returns healthy status with database connected on /api/health", async () => {
    const res = await request(app).get("/api/health");
    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
    assert.equal(res.body.database, "connected");
  });

  it("registers a student safely and blocks client role escalation", async () => {
    const res = await request(app).post("/api/auth/register").send({
      name: "Ananya Sharma",
      email: "ananya@college.edu",
      password: "password123",
      rollNumber: "24CSE042",
      department: "CSE",
      semester: 3,
      role: "admin",
    });

    assert.equal(res.status, 201);
    assert.equal(res.body.success, true);
    assert.ok(res.body.data.token);
    assert.equal(res.body.data.user.role, "student");
    assert.equal(res.body.data.user.passwordHash, undefined);

    const duplicate = await request(app).post("/api/auth/register").send({
      name: "Ananya Duplicate",
      email: "ananya@college.edu",
      password: "password123",
    });
    assert.equal(duplicate.status, 409);
  });

  it("authenticates user login, rejects invalid password, and manages profile + password", async () => {
    await request(app).post("/api/auth/register").send({
      name: "Rehan Ali",
      email: "rehan@college.edu",
      password: "secret123",
      semester: 3,
    });

    const badLogin = await request(app).post("/api/auth/login").send({
      email: "rehan@college.edu",
      password: "wrongpassword",
    });
    assert.equal(badLogin.status, 401);

    const goodLogin = await request(app).post("/api/auth/login").send({
      email: "rehan@college.edu",
      password: "secret123",
    });
    assert.equal(goodLogin.status, 200);
    const { token } = goodLogin.body.data;

    const unauthMe = await request(app).get("/api/auth/me");
    assert.equal(unauthMe.status, 401);

    const authMe = await request(app)
      .get("/api/auth/me")
      .set("Authorization", `Bearer ${token}`);
    assert.equal(authMe.status, 200);
    assert.equal(authMe.body.data.user.email, "rehan@college.edu");

    const updatedProfile = await request(app)
      .put("/api/auth/profile")
      .set("Authorization", `Bearer ${token}`)
      .send({
        bio: "Preparing for FSD Semester 3",
        semester: 4,
        role: "admin",
      });
    assert.equal(updatedProfile.status, 200);
    assert.equal(updatedProfile.body.data.user.semester, 4);
    assert.equal(updatedProfile.body.data.user.role, "student");

    const passwordChange = await request(app)
      .put("/api/auth/password")
      .set("Authorization", `Bearer ${token}`)
      .send({
        currentPassword: "secret123",
        newPassword: "newpassword456",
      });
    assert.equal(passwordChange.status, 200);

    const relogin = await request(app).post("/api/auth/login").send({
      email: "rehan@college.edu",
      password: "newpassword456",
    });
    assert.equal(relogin.status, 200);
  });
});

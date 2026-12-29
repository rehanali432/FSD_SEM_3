const { after, before, beforeEach, describe, it } = require("node:test");
const assert = require("node:assert/strict");
const mongoose = require("mongoose");
const { MongoMemoryServer } = require("mongodb-memory-server");
const request = require("supertest");
const { app, Student } = require("../server");

let mongoServer;

describe("Assignment 2 — Student CRUD REST API", () => {
  before(async () => {
    mongoServer = await MongoMemoryServer.create();
    await mongoose.connect(mongoServer.getUri());
  });

  beforeEach(async () => {
    await Student.deleteMany({});
  });

  after(async () => {
    await mongoose.disconnect();
    await mongoServer.stop();
  });

  it("performs CREATE, READ ALL, READ ONE, UPDATE, and DELETE on /students", async () => {
    // CREATE
    const created = await request(app)
      .post("/students")
      .send({ name: "Aarav Sharma", email: "aarav@example.com", rollno: 101 });
    assert.equal(created.status, 201);
    const id = created.body._id;

    // READ ALL
    const all = await request(app).get("/students");
    assert.equal(all.status, 200);
    assert.equal(all.body.length, 1);

    // READ ONE
    const one = await request(app).get(`/students/${id}`);
    assert.equal(one.status, 200);
    assert.equal(one.body.name, "Aarav Sharma");

    // UPDATE
    const updated = await request(app)
      .put(`/students/${id}`)
      .send({ name: "Aarav K. Sharma", email: "aarav@example.com", rollno: 102 });
    assert.equal(updated.status, 200);
    assert.equal(updated.body.rollno, 102);

    // DELETE
    const removed = await request(app).delete(`/students/${id}`);
    assert.equal(removed.status, 200);
    assert.equal(removed.body.message, "Student deleted successfully");

    // 404 after delete & 400 on invalid ObjectId
    const missing = await request(app).get(`/students/${id}`);
    assert.equal(missing.status, 404);
    const badId = await request(app).get("/students/not-an-id");
    assert.equal(badId.status, 400);
  });
});

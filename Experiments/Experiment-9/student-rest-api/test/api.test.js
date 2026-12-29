const { after, before, beforeEach, describe, it } = require("node:test");
const assert = require("node:assert/strict");
const mongoose = require("mongoose");
const { MongoMemoryServer } = require("mongodb-memory-server");
const request = require("supertest");
const { app, Student } = require("../server");

let mongoServer;

describe("Experiment 9 — Express + MongoDB /students CRUD", () => {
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

  it("executes POST, GET, PUT, DELETE on /students", async () => {
    const created = await request(app)
      .post("/students")
      .send({ name: "Priya", email: "priya@college.edu", rollno: 201 });
    assert.equal(created.status, 201);
    const id = created.body._id;

    const list = await request(app).get("/students");
    assert.equal(list.status, 200);
    assert.equal(list.body.length, 1);

    const updated = await request(app)
      .put(`/students/${id}`)
      .send({ name: "Priya Verma", email: "priya@college.edu", rollno: 201 });
    assert.equal(updated.status, 200);
    assert.equal(updated.body.name, "Priya Verma");

    const del = await request(app).delete(`/students/${id}`);
    assert.equal(del.status, 200);
  });
});

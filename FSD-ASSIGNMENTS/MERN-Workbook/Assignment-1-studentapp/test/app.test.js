const { after, before, beforeEach, describe, it } = require("node:test");
const assert = require("node:assert/strict");
const mongoose = require("mongoose");
const { MongoMemoryServer } = require("mongodb-memory-server");
const request = require("supertest");
const { app, Student } = require("../server");

let mongoServer;

describe("Assignment 1 — Student Registration Form", () => {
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

  it("serves public/index.html registration form on GET /", async () => {
    const res = await request(app).get("/");
    assert.equal(res.status, 200);
    assert.match(res.text, /Student Registration Form/);
    assert.match(res.text, /action="\/add-student"/);
  });

  it("stores a student in MongoDB via POST /add-student", async () => {
    const res = await request(app)
      .post("/add-student")
      .type("form")
      .send({ name: "Aarav Sharma", email: "aarav@example.com", rollno: "101" });

    assert.equal(res.status, 201);
    assert.match(res.text, /Student saved successfully!/);

    const saved = await Student.findOne({ rollno: 101 });
    assert.equal(saved.name, "Aarav Sharma");
    assert.equal(saved.email, "aarav@example.com");
  });
});

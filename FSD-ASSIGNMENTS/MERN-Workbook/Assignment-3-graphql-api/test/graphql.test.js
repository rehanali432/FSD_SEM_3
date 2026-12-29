const { describe, it } = require("node:test");
const assert = require("node:assert/strict");
const request = require("supertest");
const { app } = require("../server");

describe("Assignment 3 — Express GraphQL API", () => {
  it("executes hello, students, and student(id) queries", async () => {
    const res = await request(app)
      .post("/graphql")
      .send({
        query: `{
          hello
          students { id name course }
          student(id: "1") { name course }
        }`,
      });

    assert.equal(res.status, 200);
    assert.equal(res.body.data.hello, "Welcome to GraphQL API");
    assert.equal(res.body.data.students.length, 2);
    assert.deepEqual(res.body.data.student, { name: "Aarav", course: "CSE" });
  });

  it("supports the addStudent mutation extension", async () => {
    const res = await request(app)
      .post("/graphql")
      .send({
        query: `mutation {
          addStudent(name: "Rehan", course: "CSE") {
            id
            name
            course
          }
        }`,
      });

    assert.equal(res.status, 200);
    assert.equal(res.body.data.addStudent.id, "3");
    assert.equal(res.body.data.addStudent.name, "Rehan");
    assert.equal(res.body.data.addStudent.course, "CSE");
  });
});

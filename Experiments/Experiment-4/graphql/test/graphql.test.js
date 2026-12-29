const { describe, it } = require("node:test");
const assert = require("node:assert/strict");
const request = require("supertest");
const { app } = require("../server");

describe("Experiment 4 — GraphQL API", () => {
  it("handles GraphQL queries and addStudent mutation", async () => {
    const queryRes = await request(app)
      .post("/graphql")
      .send({ query: "{ hello students { id name course } }" });

    assert.equal(queryRes.status, 200);
    assert.equal(queryRes.body.data.hello, "Welcome to GraphQL API");
    assert.equal(queryRes.body.data.students.length, 2);

    const mutRes = await request(app)
      .post("/graphql")
      .send({
        query: 'mutation { addStudent(name: "Sneha", course: "CSE") { id name course } }',
      });
    assert.equal(mutRes.status, 200);
    assert.equal(mutRes.body.data.addStudent.id, "3");
  });
});

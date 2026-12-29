const { describe, it } = require("node:test");
const assert = require("node:assert/strict");
const request = require("supertest");
const { app } = require("../server");

describe("Assignment 4 — FSD Notes Portal API", () => {
  it("lists available notes on GET /api/notes", async () => {
    const res = await request(app).get("/api/notes");
    assert.equal(res.status, 200);
    assert.equal(res.body.length, 3);
  });

  it("downloads valid PDF files via GET /files/:file", async () => {
    for (const file of ["FSD-Node.pdf", "React-Notes.pdf", "JavaScript-Notes.pdf"]) {
      const res = await request(app).get(`/files/${file}`);
      assert.equal(res.status, 200);
      assert.match(res.headers["content-disposition"], new RegExp(file));
      assert.ok(res.body.toString("utf8").startsWith("%PDF-1.4"));
    }
  });

  it("returns 404 for missing files and neutralizes path traversal", async () => {
    const missing = await request(app).get("/files/Unknown.pdf");
    assert.equal(missing.status, 404);

    const traversal = await request(app).get("/files/..%2Fserver.js");
    assert.equal(traversal.status, 404);
  });
});

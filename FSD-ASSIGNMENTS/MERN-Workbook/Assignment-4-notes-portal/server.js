const express = require("express");
const cors = require("cors");
const path = require("path");

const app = express();
const filesDir = path.join(__dirname, "files");

const NOTES_CATALOG = [
  {
    name: "FSD Node.js & Express Notes",
    file: "FSD-Node.pdf",
    category: "Backend",
    summary: "Node.js core modules, Express routing, middleware, and REST APIs.",
  },
  {
    name: "React Hooks & Components Notes",
    file: "React-Notes.pdf",
    category: "Frontend",
    summary: "Functional components, props, useState, useEffect, and routing.",
  },
  {
    name: "JavaScript ES6+ Quick Reference",
    file: "JavaScript-Notes.pdf",
    category: "Programming",
    summary: "Promises, async/await, array methods, closures, and DOM events.",
  },
];

app.use(cors());

app.get("/api/notes", (_req, res) => {
  res.json(NOTES_CATALOG);
});

app.get("/files/:file", (req, res) => {
  const fileName = path.basename(req.params.file);
  const filePath = path.join(filesDir, fileName);

  res.download(filePath, fileName, (err) => {
    if (err && !res.headersSent) {
      res.status(404).send("File not found");
    }
  });
});

if (require.main === module) {
  const PORT = Number(process.env.PORT) || 5000;
  app.listen(PORT, () => {
    console.log(`Notes Portal API running on http://localhost:${PORT}`);
  });
}

module.exports = { app, NOTES_CATALOG };

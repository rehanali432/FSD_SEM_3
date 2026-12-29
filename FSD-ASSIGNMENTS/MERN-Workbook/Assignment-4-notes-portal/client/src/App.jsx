import { useState } from "react";

const API_BASE = import.meta.env.VITE_PORTAL_API_URL || "http://localhost:5000";

const DOCUMENTS = [
  {
    name: "FSD Node.js & Express Notes",
    file: "FSD-Node.pdf",
    category: "Backend",
    description: "Node.js core modules, Express routing, middleware, and REST APIs.",
  },
  {
    name: "React Hooks & Components Notes",
    file: "React-Notes.pdf",
    category: "Frontend",
    description: "Functional components, props, useState, useEffect, and routing.",
  },
  {
    name: "JavaScript ES6+ Quick Reference",
    file: "JavaScript-Notes.pdf",
    category: "Programming",
    description: "Promises, async/await, array methods, closures, and DOM events.",
  },
];

export default function App() {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");

  const filteredDocuments = DOCUMENTS.filter((doc) => {
    const matchesSearch = `${doc.name} ${doc.file} ${doc.category}`
      .toLowerCase()
      .includes(search.trim().toLowerCase());
    const matchesCategory = category === "All" || doc.category === category;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="portal">
      <header className="portal-header">
        <div>
          <p className="eyebrow">ASSIGNMENT 4 · FSD NOTES PORTAL</p>
          <h1>Search &amp; Download Study Notes</h1>
          <p className="subtitle">
            Filter available subject PDFs and download directly from the Express server.
          </p>
        </div>
      </header>

      <section className="controls">
        <input
          type="search"
          placeholder="Search notes (e.g. React, Node, JavaScript)..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select value={category} onChange={(e) => setCategory(e.target.value)}>
          <option value="All">All Subjects</option>
          <option value="Backend">Backend</option>
          <option value="Frontend">Frontend</option>
          <option value="Programming">Programming</option>
        </select>
      </section>

      <main className="notes-list">
        {filteredDocuments.length === 0 ? (
          <div className="empty">
            <strong>No matching notes found</strong>
            <p>Try clearing the search query or selecting All Subjects.</p>
          </div>
        ) : (
          filteredDocuments.map((doc) => (
            <article className="note-row" key={doc.file}>
              <div>
                <span className="tag">{doc.category}</span>
                <h2>{doc.name}</h2>
                <p>{doc.description}</p>
                <code>{doc.file}</code>
              </div>

              <a
                className="download-btn"
                href={`${API_BASE}/files/${encodeURIComponent(doc.file)}`}
                download={doc.file}
              >
                Download PDF ↓
              </a>
            </article>
          ))
        )}
      </main>
    </div>
  );
}

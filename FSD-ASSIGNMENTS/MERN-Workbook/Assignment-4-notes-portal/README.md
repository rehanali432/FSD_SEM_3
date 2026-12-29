# Assignment 4 — FSD Notes Portal (React + Express)

## Objective
Build a Notes Portal where students can search available study notes (`FSD-Node.pdf`, `React-Notes.pdf`, `JavaScript-Notes.pdf`) and download PDF files from an Express server.

## Execution

### 1. Start Express File Server
```bash
npm install
node server.js
```
Serves `GET /files/:file` and `GET /api/notes` on http://localhost:5000.

### 2. Start React Frontend
```bash
cd client
npm install
npm run dev
```
Open http://localhost:5174, search notes by name or subject, and click **Download PDF**.

## Verification
```bash
# Backend download & path-safety tests
npm test

# Frontend production build check
cd client && npm run build
```

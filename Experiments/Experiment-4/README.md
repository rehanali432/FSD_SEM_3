# Experiment 4: Basic GraphQL API (`express-graphql`) & Node.js Streams

## Part A — 25VA351 Syllabus: Basic GraphQL API (`graphql/`)
- **Objective:** Set up a GraphQL API using Express (`express@4`), `graphql`, and `express-graphql` with GraphiQL enabled and `addStudent` mutation support.
- **Source Code:** [graphql/server.js](./graphql/server.js)
- **Run & Test:**
  ```bash
  cd graphql
  npm install
  npm test
  node server.js
  ```
  Open http://localhost:4000/graphql and run `{ hello }` or `{ students { id name course } }`.

---

## Part B — Asynchronous Node.js Streams and HTTP Query Routing

## Objective
To understand Node.js readable/writable file streams for handling data efficiently in chunks and implement URL query-parameter parsing in the built-in `http` module.

## Technologies Used
- Node.js (`http`, `fs`, `path`, `url`)

## Source Code
See [asyncStreamsAndRoutes.js](./asyncStreamsAndRoutes.js).

## Procedure
1. Open a terminal inside `Experiments/Experiment-4/`.
2. Run `node asyncStreamsAndRoutes.js`.
3. Visit `http://localhost:3004/notes?topic=streams` or `http://localhost:3004/stream-log` in a browser or `curl`.

## Expected Output
- Console prints `Experiment 4 server running at http://localhost:3004`.
- `/notes?topic=streams` returns JSON containing the parsed query parameter.
- `/stream-log` streams the generated sample log file using `fs.createReadStream().pipe(res)` without loading the entire file into memory at once.

## Verification Instructions
Run `node --check asyncStreamsAndRoutes.js` for syntax verification, then start the server and request `/notes?topic=express` and `/stream-log` using `curl` or a browser.

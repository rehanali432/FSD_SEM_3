# Experiment 4: Asynchronous Node.js Streams and HTTP Query Routing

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

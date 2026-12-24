/*
====================================================
EXPERIMENT 4
TITLE: Asynchronous Node.js Streams & Query Routing
====================================================
*/

const http = require("http");
const fs = require("fs");
const path = require("path");

const sampleLogPath = path.join(__dirname, "sample-stream.log");

// Ensure a small log file exists for demonstrating readable streams
if (!fs.existsSync(sampleLogPath)) {
  fs.writeFileSync(
    sampleLogPath,
    "[INFO] Experiment 4 stream initialized\n[INFO] Chunked transfer ready\n",
    "utf8"
  );
}

const server = http.createServer((req, res) => {
  const parsedUrl = new URL(req.url, "http://localhost:3004");

  if (req.method === "GET" && parsedUrl.pathname === "/notes") {
    const topic = parsedUrl.searchParams.get("topic") || "general";
    res.writeHead(200, { "Content-Type": "application/json" });
    return res.end(
      JSON.stringify({
        experiment: 4,
        topic,
        message: `Query routing matched topic: ${topic}`,
      })
    );
  }

  if (req.method === "GET" && parsedUrl.pathname === "/stream-log") {
    res.writeHead(200, { "Content-Type": "text/plain; charset=utf-8" });
    const stream = fs.createReadStream(sampleLogPath, { encoding: "utf8" });
    stream.on("error", () => {
      res.writeHead(500);
      res.end("Failed to read stream");
    });
    return stream.pipe(res);
  }

  res.writeHead(404, { "Content-Type": "application/json" });
  return res.end(JSON.stringify({ error: "Route not found" }));
});

server.listen(3004, () => {
  console.log("Experiment 4 server running at http://localhost:3004");
});


require("dotenv").config();

const express = require("express");
const path = require("path");

const app = express();

const PORT = process.env.PORT || 3000;

// Serve frontend files
app.use(express.static(path.join(__dirname, "../public")));

// Health endpoint
app.get("/health", (req, res) => {
  res.status(200).json({
    status: "healthy",
    service: "Node.js Service Monitor",
    timestamp: new Date().toISOString()
  });
});

// System information endpoint
app.get("/api/status", (req, res) => {
  const memory = process.memoryUsage();

  res.json({
    service: "Node.js Service Monitor",
    status: "running",
    uptime: process.uptime(),
    memoryUsage: {
      rss: memory.rss,
      heapUsed: memory.heapUsed,
      heapTotal: memory.heapTotal
    },
    environment: process.env.NODE_ENV || "development",
    port: PORT,
    timestamp: new Date().toISOString()
  });
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(`Service Monitor running on port ${PORT}`);
});

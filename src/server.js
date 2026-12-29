require("dotenv").config();

const express = require("express");
const path = require("path");
const fs = require("fs");

const app = express();

const PORT = process.env.PORT || 3000;

// Persistent log directory inside the container
const LOG_DIR = "/app/logs";
const LOG_FILE = path.join(LOG_DIR, "application.log");

// Create log directory if it doesn't exist
fs.mkdirSync(LOG_DIR, { recursive: true });

// Function to write application logs
function writeLog(message) {
  const timestamp = new Date().toISOString();

  const logMessage = `[${timestamp}] ${message}\n`;

  fs.appendFileSync(LOG_FILE, logMessage);
}

// Serve frontend files
app.use(express.static(path.join(__dirname, "../public")));

// Record incoming requests
app.use((req, res, next) => {
  writeLog(`${req.method} ${req.url}`);
  next();
});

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

// Start server
app.listen(PORT, "0.0.0.0", () => {
  writeLog(`Service Monitor started on port ${PORT}`);
  console.log(`Service Monitor running on port ${PORT}`);
});
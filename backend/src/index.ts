import fs from "fs";
import path from "path";
import http from "http";
import { config } from "./config";
import app from "./app";
import { setupSocket } from "./lib/socket";

const start = async () => {
  try {
    // Ensure uploads directory exists
    const uploadsDir = path.join(__dirname, "..", "uploads");
    if (!fs.existsSync(uploadsDir)) {
      fs.mkdirSync(uploadsDir, { recursive: true });
      console.log(`  📁 Created uploads directory`);
    }

    // Create HTTP server for Socket.IO support
    const httpServer = http.createServer(app);

    // Set up Socket.IO
    setupSocket(httpServer);

    httpServer.listen(config.port, () => {
      console.log(`
  🎓 Mentora API Server
  ──────────────────────
  Environment : ${config.nodeEnv}
  Port        : ${config.port}
  Frontend    : ${config.frontendUrl}
  WebSocket   : ✅
  `);
    });
  } catch (error) {
    console.error("Failed to start server:", error);
    process.exit(1);
  }
};

start();

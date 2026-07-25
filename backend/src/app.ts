import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import { config } from "./config";
import authRoutes from "./routes/auth.routes";
import tutorRoutes from "./routes/tutor.routes";
import verificationRoutes from "./routes/verification.routes";
import messagingRoutes from "./routes/messaging.routes";
import requestRoutes from "./routes/request.routes";
import { errorHandler } from "./middleware/error";

const app = express();

// Security
app.use(helmet());
app.use(
  cors({
    origin: config.frontendUrl,
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

// Body parsing
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));

// Logging
if (config.nodeEnv === "development") {
  app.use(morgan("dev"));
}

// Health check
app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/tutors", tutorRoutes);
app.use("/api/verification", verificationRoutes);
app.use("/api/messaging", messagingRoutes);
app.use("/api/requests", requestRoutes);

// Error handling
app.use(errorHandler);

export default app;

import "dotenv/config";
import express from "express";
import cors from "cors";

import incidentRoutes from "./routes/incidentRoutes.js";
import analyticsRoutes from "./routes/analyticsRoutes.js";
import errorHandler from "./middleware/errorHandler.js";

const app = express();

// CORS configuration
app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
  }),
);

// Parse JSON requests
app.use(express.json({ limit: "1mb" }));

// Health check API
app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    application: "CloudPulse",
    status: "Healthy",
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
  });
});

// Incident APIs
app.use("/api/incidents", incidentRoutes);

// Analytics APIs
app.use("/api/analytics", analyticsRoutes);

// Handle unknown routes
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "Route not found",
  });
});

// Global error handler
app.use(errorHandler);

export default app;

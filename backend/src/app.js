import "dotenv/config";
import cors from "cors";
import express from "express";
import { createStudyRouter } from "./routes/studyRoutes.js";
import { AppError, generateStudyContent } from "./services/geminiService.js";

/**
 * Builds the Express application without binding to a network port.
 * This allows both local server.js and Vercel serverless functions to share it.
 * @param {{ generator?: typeof generateStudyContent }} [options]
 */
export function createApp(options = {}) {
  const app = express();

  const allowedOrigin = process.env.CLIENT_ORIGIN || "http://localhost:5173";
  app.use(
    cors({
      origin(origin, callback) {
        // Allow same-origin requests (like Vercel serverless or curl/tests without Origin)
        if (!origin || origin === allowedOrigin) {
          return callback(null, true);
        }
        return callback(new AppError("Origin not allowed by CORS.", 403));
      },
    })
  );

  app.use(express.json({ limit: "16kb" }));

  app.use("/api", createStudyRouter({ generator: options.generator }));

  // Handle unknown /api routes cleanly
  app.use("/api", (_req, res) => {
    res.status(404).json({ error: "API endpoint not found." });
  });

  // Centralized error handler — never expose internal stack traces or secrets
  app.use((err, _req, res, _next) => {
    if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
      return res.status(400).json({ error: "Invalid JSON in request body." });
    }

    if (err instanceof AppError) {
      return res.status(err.statusCode).json({ error: err.message });
    }

    console.error("Unexpected server error:", err?.message || err);
    return res.status(500).json({
      error: "An unexpected server error occurred. Please try again.",
    });
  });

  return app;
}

const app = createApp();
export default app;

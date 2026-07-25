import express, { type Request, Response, NextFunction } from "express";
import { registerRoutes } from "./routes";
import { setupVite, serveStatic, log } from "./vite";
import { connectDB } from "./db";

// Initialize the Express application

const app = express();
// Middleware to parse JSON request bodies
app.use(express.json());
// Middleware to parse URL-encoded request bodies
app.use(express.urlencoded({ extended: false }));

// Custom logging middleware to track request duration and response
app.use((req, res, next) => {
  const start = Date.now();
  const path = req.path;
  let capturedJsonResponse: Record<string, any> | undefined = undefined;

  const originalResJson = res.json;
  res.json = function (bodyJson, ...args) {
    capturedJsonResponse = bodyJson;
    return originalResJson.apply(res, [bodyJson, ...args]);
  };

  res.on("finish", () => {
    const duration = Date.now() - start;
    if (path.startsWith("/api")) {
      let logLine = `${req.method} ${path} ${res.statusCode} in ${duration}ms`;
      if (capturedJsonResponse) {
        logLine += ` :: ${JSON.stringify(capturedJsonResponse)}`;
      }

      if (logLine.length > 80) {
        logLine = logLine.slice(0, 79) + "…";
      }

      log(logLine);
    }
  });

  next();
});

// IIFE (Immediately Invoked Function Expression) to use async/await at the top level
(async () => {
  await connectDB();
  // Register all application routes
  const server = await registerRoutes(app);

  // Global error handling middleware
  app.use((err: any, _req: Request, res: Response, _next: NextFunction) => {
    const status = err.status || err.statusCode || 500;
    const message = err.message || "Internal Server Error";

    res.status(status).json({ message });
    // Log the error internally (optional)
    // console.error(err);
    throw err; // Re-throwing might not be necessary depending on desired behavior
  });

  // Conditional setup for Vite development server or static file serving
  // Importantly, this runs *after* API routes are registered
  // to ensure the Vite/static catch-all doesn't override API endpoints.
  if (app.get("env") === "development") {
    // In development mode, setup Vite for HMR (Hot Module Replacement)
    await setupVite(app, server);
  } else {
    // In production mode, serve static build files
    serveStatic(app);
  }

  // Define the port number. Port 5000 is used consistently.
  // This single server instance serves both the backend API and the frontend client.
  const port = 5001;
  // Start the HTTP server
  server.listen({
    port,
    host: "0.0.0.0",
    reusePort: true,
  }, () => {
    log(`serving on port ${port}`);
  });
})();

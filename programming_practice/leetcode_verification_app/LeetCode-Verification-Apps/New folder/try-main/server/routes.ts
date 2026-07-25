import express, { type Express, Request, Response, NextFunction } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupWebSocketServer } from "./ws";
import { z } from "zod";
import { insertUserSchema, insertDatasetSchema, insertInsightSchema, insertMessageSchema, insertVisualizationSchema } from "@shared/schema";
import bcrypt from "bcryptjs";
import session from "express-session";
import MemoryStore from "memorystore";
import passport from "passport";
import { Strategy as LocalStrategy } from "passport-local";

// Create session store
const SessionStore = MemoryStore(session);

export async function registerRoutes(app: Express): Promise<Server> {
  // Session configuration
  app.use(
    session({
      secret: process.env.SESSION_SECRET || "datainsight-secret",
      resave: false,
      saveUninitialized: false,
      store: new SessionStore({
        checkPeriod: 86400000, // prune expired entries every 24h
      }),
      cookie: {
        maxAge: 24 * 60 * 60 * 1000, // 24 hours
        secure: process.env.NODE_ENV === "production",
      },
    })
  );

  // Passport configuration
  app.use(passport.initialize());
  app.use(passport.session());

  // Configure passport local strategy
  passport.use(
    new LocalStrategy(async (username, password, done) => {
      try {
        const user = await storage.getUserByUsername(username);
        if (!user) {
          return done(null, false, { message: "Incorrect username" });
        }

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
          return done(null, false, { message: "Incorrect password" });
        }

        return done(null, user);
      } catch (error) {
        return done(error);
      }
    })
  );

  passport.serializeUser((user: any, done) => {
    done(null, user.id);
  });

  passport.deserializeUser(async (id: number, done) => {
    try {
      const user = await storage.getUser(id);
      done(null, user);
    } catch (error) {
      done(error);
    }
  });

  // Authentication middleware
  const isAuthenticated = (req: Request, res: Response, next: NextFunction) => {
    if (req.isAuthenticated()) {
      return next();
    }
    res.status(401).json({ message: "Unauthorized" });
  };

  // Auth routes
  app.post("/api/auth/register", async (req, res) => {
    try {
      const userData = insertUserSchema.parse(req.body);
      const existingUser = await storage.getUserByUsername(userData.username);
      if (existingUser) {
        return res.status(400).json({ message: "Username already exists" });
      }

      const existingEmail = await storage.getUserByEmail(userData.email);
      if (existingEmail) {
        return res.status(400).json({ message: "Email already exists" });
      }

      // Hash password
      const hashedPassword = await bcrypt.hash(userData.password, 10);
      const user = await storage.createUser({
        ...userData,
        password: hashedPassword,
      });

      // Remove password from response
      const { password, ...userWithoutPassword } = user;
      res.status(201).json(userWithoutPassword);
    } catch (error) {
      console.error(error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid input", errors: error.errors });
      }
      res.status(500).json({ message: "Server error" });
    }
  });

  app.post("/api/auth/login", passport.authenticate("local"), (req, res) => {
    const { password, ...userWithoutPassword } = req.user as any;
    res.json({ user: userWithoutPassword });
  });

  app.post("/api/auth/logout", (req, res) => {
    req.logout(() => {
      res.json({ message: "Logged out successfully" });
    });
  });

  app.get("/api/auth/user", (req, res) => {
    if (!req.user) {
      return res.status(401).json({ message: "Not authenticated" });
    }
    const { password, ...userWithoutPassword } = req.user as any;
    res.json(userWithoutPassword);
  });

  // Dataset routes
  app.get("/api/datasets", isAuthenticated, async (req, res) => {
    try {
      const userId = (req.user as any).id;
      const datasets = await storage.getDatasetsByUser(userId);
      res.json(datasets);
    } catch (error) {
      console.error(error);
      res.status(500).json({ message: "Server error" });
    }
  });

  app.get("/api/datasets/:id", isAuthenticated, async (req, res) => {
    try {
      const datasetId = parseInt(req.params.id);
      if (isNaN(datasetId)) {
        return res.status(400).json({ message: "Invalid dataset ID" });
      }

      const dataset = await storage.getDataset(datasetId);
      if (!dataset) {
        return res.status(404).json({ message: "Dataset not found" });
      }

      // Check if the dataset belongs to the current user
      if (dataset.userId !== (req.user as any).id) {
        return res.status(403).json({ message: "Not authorized to access this dataset" });
      }

      res.json(dataset);
    } catch (error) {
      console.error(error);
      res.status(500).json({ message: "Server error" });
    }
  });

  app.post("/api/datasets", isAuthenticated, async (req, res) => {
    try {
      const userId = (req.user as any).id;
      const datasetData = insertDatasetSchema.parse({
        ...req.body,
        userId,
      });
      
      const dataset = await storage.createDataset(datasetData);
      res.status(201).json(dataset);
    } catch (error) {
      console.error(error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid input", errors: error.errors });
      }
      res.status(500).json({ message: "Server error" });
    }
  });

  app.put("/api/datasets/:id", isAuthenticated, async (req, res) => {
    try {
      const datasetId = parseInt(req.params.id);
      if (isNaN(datasetId)) {
        return res.status(400).json({ message: "Invalid dataset ID" });
      }

      const dataset = await storage.getDataset(datasetId);
      if (!dataset) {
        return res.status(404).json({ message: "Dataset not found" });
      }

      // Check if the dataset belongs to the current user
      if (dataset.userId !== (req.user as any).id) {
        return res.status(403).json({ message: "Not authorized to update this dataset" });
      }

      const updatedDataset = await storage.updateDataset(datasetId, req.body);
      res.json(updatedDataset);
    } catch (error) {
      console.error(error);
      res.status(500).json({ message: "Server error" });
    }
  });

  app.delete("/api/datasets/:id", isAuthenticated, async (req, res) => {
    try {
      const datasetId = parseInt(req.params.id);
      if (isNaN(datasetId)) {
        return res.status(400).json({ message: "Invalid dataset ID" });
      }

      const dataset = await storage.getDataset(datasetId);
      if (!dataset) {
        return res.status(404).json({ message: "Dataset not found" });
      }

      // Check if the dataset belongs to the current user
      if (dataset.userId !== (req.user as any).id) {
        return res.status(403).json({ message: "Not authorized to delete this dataset" });
      }

      await storage.deleteDataset(datasetId);
      res.json({ message: "Dataset deleted successfully" });
    } catch (error) {
      console.error(error);
      res.status(500).json({ message: "Server error" });
    }
  });

  // Insight routes
  app.get("/api/insights/dataset/:datasetId", isAuthenticated, async (req, res) => {
    try {
      const datasetId = parseInt(req.params.datasetId);
      if (isNaN(datasetId)) {
        return res.status(400).json({ message: "Invalid dataset ID" });
      }

      const dataset = await storage.getDataset(datasetId);
      if (!dataset) {
        return res.status(404).json({ message: "Dataset not found" });
      }

      // Check if the dataset belongs to the current user
      if (dataset.userId !== (req.user as any).id) {
        return res.status(403).json({ message: "Not authorized to access insights for this dataset" });
      }

      const insights = await storage.getInsightsByDataset(datasetId);
      res.json(insights);
    } catch (error) {
      console.error(error);
      res.status(500).json({ message: "Server error" });
    }
  });

  app.post("/api/insights", isAuthenticated, async (req, res) => {
    try {
      const insightData = insertInsightSchema.parse(req.body);
      
      // Check if the dataset exists and belongs to the current user
      const dataset = await storage.getDataset(insightData.datasetId);
      if (!dataset) {
        return res.status(404).json({ message: "Dataset not found" });
      }

      if (dataset.userId !== (req.user as any).id) {
        return res.status(403).json({ message: "Not authorized to add insights to this dataset" });
      }

      const insight = await storage.createInsight(insightData);
      res.status(201).json(insight);
    } catch (error) {
      console.error(error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid input", errors: error.errors });
      }
      res.status(500).json({ message: "Server error" });
    }
  });

  app.put("/api/insights/:id", isAuthenticated, async (req, res) => {
    try {
      const insightId = parseInt(req.params.id);
      if (isNaN(insightId)) {
        return res.status(400).json({ message: "Invalid insight ID" });
      }

      const insight = await storage.getInsight(insightId);
      if (!insight) {
        return res.status(404).json({ message: "Insight not found" });
      }

      // Check if the insight's dataset belongs to the current user
      const dataset = await storage.getDataset(insight.datasetId);
      if (!dataset || dataset.userId !== (req.user as any).id) {
        return res.status(403).json({ message: "Not authorized to update this insight" });
      }

      const updatedInsight = await storage.updateInsight(insightId, req.body);
      res.json(updatedInsight);
    } catch (error) {
      console.error(error);
      res.status(500).json({ message: "Server error" });
    }
  });

  app.delete("/api/insights/:id", isAuthenticated, async (req, res) => {
    try {
      const insightId = parseInt(req.params.id);
      if (isNaN(insightId)) {
        return res.status(400).json({ message: "Invalid insight ID" });
      }

      const insight = await storage.getInsight(insightId);
      if (!insight) {
        return res.status(404).json({ message: "Insight not found" });
      }

      // Check if the insight's dataset belongs to the current user
      const dataset = await storage.getDataset(insight.datasetId);
      if (!dataset || dataset.userId !== (req.user as any).id) {
        return res.status(403).json({ message: "Not authorized to delete this insight" });
      }

      await storage.deleteInsight(insightId);
      res.json({ message: "Insight deleted successfully" });
    } catch (error) {
      console.error(error);
      res.status(500).json({ message: "Server error" });
    }
  });

  // Chat/Message routes
  app.get("/api/messages/dataset/:datasetId", isAuthenticated, async (req, res) => {
    try {
      const datasetId = parseInt(req.params.datasetId);
      if (isNaN(datasetId)) {
        return res.status(400).json({ message: "Invalid dataset ID" });
      }

      const dataset = await storage.getDataset(datasetId);
      if (!dataset) {
        return res.status(404).json({ message: "Dataset not found" });
      }

      // Check if the dataset belongs to the current user
      if (dataset.userId !== (req.user as any).id) {
        return res.status(403).json({ message: "Not authorized to access messages for this dataset" });
      }

      const messages = await storage.getMessagesByDataset(datasetId);
      res.json(messages);
    } catch (error) {
      console.error(error);
      res.status(500).json({ message: "Server error" });
    }
  });

  app.post("/api/messages", isAuthenticated, async (req, res) => {
    try {
      const userId = (req.user as any).id;
      const messageData = insertMessageSchema.parse({
        ...req.body,
        userId,
      });
      
      // If message is associated with a dataset, check access
      if (messageData.datasetId) {
        const dataset = await storage.getDataset(messageData.datasetId);
        if (!dataset) {
          return res.status(404).json({ message: "Dataset not found" });
        }

        if (dataset.userId !== userId) {
          return res.status(403).json({ message: "Not authorized to send messages for this dataset" });
        }
      }

      const message = await storage.createMessage(messageData);
      res.status(201).json(message);
    } catch (error) {
      console.error(error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid input", errors: error.errors });
      }
      res.status(500).json({ message: "Server error" });
    }
  });

  // Visualization routes
  app.get("/api/visualizations/dataset/:datasetId", isAuthenticated, async (req, res) => {
    try {
      const datasetId = parseInt(req.params.datasetId);
      if (isNaN(datasetId)) {
        return res.status(400).json({ message: "Invalid dataset ID" });
      }

      const dataset = await storage.getDataset(datasetId);
      if (!dataset) {
        return res.status(404).json({ message: "Dataset not found" });
      }

      // Check if the dataset belongs to the current user
      if (dataset.userId !== (req.user as any).id) {
        return res.status(403).json({ message: "Not authorized to access visualizations for this dataset" });
      }

      const visualizations = await storage.getVisualizationsByDataset(datasetId);
      res.json(visualizations);
    } catch (error) {
      console.error(error);
      res.status(500).json({ message: "Server error" });
    }
  });

  app.post("/api/visualizations", isAuthenticated, async (req, res) => {
    try {
      const userId = (req.user as any).id;
      const visualizationData = insertVisualizationSchema.parse({
        ...req.body,
        userId,
      });
      
      // Check if the dataset exists and belongs to the current user
      const dataset = await storage.getDataset(visualizationData.datasetId);
      if (!dataset) {
        return res.status(404).json({ message: "Dataset not found" });
      }

      if (dataset.userId !== userId) {
        return res.status(403).json({ message: "Not authorized to add visualizations to this dataset" });
      }

      const visualization = await storage.createVisualization(visualizationData);
      res.status(201).json(visualization);
    } catch (error) {
      console.error(error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid input", errors: error.errors });
      }
      res.status(500).json({ message: "Server error" });
    }
  });

  app.put("/api/visualizations/:id", isAuthenticated, async (req, res) => {
    try {
      const visualizationId = parseInt(req.params.id);
      if (isNaN(visualizationId)) {
        return res.status(400).json({ message: "Invalid visualization ID" });
      }

      const visualization = await storage.getVisualization(visualizationId);
      if (!visualization) {
        return res.status(404).json({ message: "Visualization not found" });
      }

      // Check if the visualization belongs to the current user
      if (visualization.userId !== (req.user as any).id) {
        return res.status(403).json({ message: "Not authorized to update this visualization" });
      }

      const updatedVisualization = await storage.updateVisualization(visualizationId, req.body);
      res.json(updatedVisualization);
    } catch (error) {
      console.error(error);
      res.status(500).json({ message: "Server error" });
    }
  });

  app.delete("/api/visualizations/:id", isAuthenticated, async (req, res) => {
    try {
      const visualizationId = parseInt(req.params.id);
      if (isNaN(visualizationId)) {
        return res.status(400).json({ message: "Invalid visualization ID" });
      }

      const visualization = await storage.getVisualization(visualizationId);
      if (!visualization) {
        return res.status(404).json({ message: "Visualization not found" });
      }

      // Check if the visualization belongs to the current user
      if (visualization.userId !== (req.user as any).id) {
        return res.status(403).json({ message: "Not authorized to delete this visualization" });
      }

      await storage.deleteVisualization(visualizationId);
      res.json({ message: "Visualization deleted successfully" });
    } catch (error) {
      console.error(error);
      res.status(500).json({ message: "Server error" });
    }
  });

  const httpServer = createServer(app);
  
  // Setup WebSocket server
  setupWebSocketServer(httpServer);

  return httpServer;
}

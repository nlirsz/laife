import type { Express } from "express";
import { createServer, type Server } from "http";
import path from "path";
import { storage } from "./storage";
import {
  insertLifeAreaSchema,
  insertGoalSchema,
  insertJournalEntrySchema,
  insertProgressEntrySchema,
  insertInsightSchema,
  insertTodayTaskSchema,
  insertSocialPostSchema,
  insertUserSchema
} from "@shared/schema";
import { registerInsightRoutes } from "./routes/insights";
import { registerIntegrationRoutes, getIntegrations, connectIntegration } from "./routes/integrations";
import { registerAuthRoutes } from "./routes/auth";
import { requireAuth } from "./middleware/auth";
import { handleDataDeletionCallback, getDataDeletionStatus } from "./routes/data-deletion";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth routes
  app.post("/api/auth/register", async (req, res) => {
    try {
      const { username, name, email, password } = req.body;

      if (!username || !name || !email || !password) {
        return res.status(400).json({ error: "All fields are required" });
      }

      // Check if user already exists
      const existingUser = await storage.getUserByEmail(email);
      if (existingUser) {
        return res.status(400).json({ error: "User already exists with this email" });
      }

      // Hash password
      const hashedPassword = await bcrypt.hash(password, 10);

      // Create user
      const userData = insertUserSchema.parse({
        username,
        name,
        email,
        password: hashedPassword
      });

      const user = await storage.createUser(userData);

      // Generate JWT token
      const token = jwt.sign(
        { userId: user.id, email: user.email },
        process.env.JWT_SECRET || "your-secret-key",
        { expiresIn: "7d" }
      );

      res.json({ user: { id: user.id, username: user.username, name: user.name, email: user.email }, token });
    } catch (error) {
      console.error("Registration error:", error);
      res.status(500).json({ error: "Failed to register user" });
    }
  });

  app.post("/api/auth/login", async (req, res) => {
    try {
      const { email, password } = req.body;

      if (!email || !password) {
        return res.status(400).json({ error: "Email and password are required" });
      }

      // Find user by email
      const user = await storage.getUserByEmail(email);
      if (!user) {
        return res.status(401).json({ error: "Invalid credentials" });
      }

      // Check password
      const isValidPassword = await bcrypt.compare(password, user.password || "");
      if (!isValidPassword) {
        return res.status(401).json({ error: "Invalid credentials" });
      }

      // Generate JWT token
      const token = jwt.sign(
        { userId: user.id, email: user.email },
        process.env.JWT_SECRET || "your-secret-key",
        { expiresIn: "7d" }
      );

      res.json({ user: { id: user.id, username: user.username, name: user.name, email: user.email }, token });
    } catch (error) {
      console.error("Login error:", error);
      res.status(500).json({ error: "Failed to login" });
    }
  });

  app.post("/api/auth/logout", (req, res) => {
    req.logout((err) => {
      if (err) {
        return res.status(500).json({ error: "Failed to logout" });
      }
      res.json({ success: true });
    });
  });

  // User routes
  app.get("/api/user", async (req, res) => {
    try {
      // Check for JWT token first
      const token = req.headers.authorization?.replace('Bearer ', '');
      if (token) {
        try {
          const decoded = jwt.verify(token, process.env.JWT_SECRET || "your-secret-key") as any;
          const user = await storage.getUserById(decoded.userId);
          if (user) {
            return res.json(user);
          }
        } catch {
          // Token invalid, continue to session check
        }
      }

      // Fallback to session-based auth
      if (!req.isAuthenticated()) {
        return res.status(401).json({ error: "Not authenticated" });
      }
      res.json(req.user);
    } catch (error) {
      res.status(500).json({ error: "Failed to get user" });
    }
  });

  // Life areas routes
  app.get("/api/life-areas", async (req, res) => {
    try {
      if (!req.isAuthenticated()) {
        return res.status(401).json({ error: "Not authenticated" });
      }
      const lifeAreas = await storage.getLifeAreas(req.user.id);
      res.json(lifeAreas);
    } catch (error) {
      res.status(500).json({ error: "Failed to get life areas" });
    }
  });

  app.post("/api/life-areas", async (req, res) => {
    try {
      if (!req.isAuthenticated()) {
        return res.status(401).json({ error: "Not authenticated" });
      }

      const data = insertLifeAreaSchema.parse({ ...req.body, userId: req.user.id });
      const lifeArea = await storage.createLifeArea(data);
      res.json(lifeArea);
    } catch (error) {
      res.status(400).json({ error: "Invalid life area data" });
    }
  });

  app.patch("/api/life-areas/:id", async (req, res) => {
    try {
      if (!req.isAuthenticated()) {
        return res.status(401).json({ error: "Not authenticated" });
      }
      const { id } = req.params;
      const updates = req.body;
      const lifeArea = await storage.updateLifeArea(id, updates);
      if (!lifeArea) {
        return res.status(404).json({ error: "Life area not found" });
      }
      res.json(lifeArea);
    } catch (error) {
      res.status(400).json({ error: "Failed to update life area" });
    }
  });

  // Goals routes
  app.get("/api/goals", async (req, res) => {
    try {
      if (!req.isAuthenticated()) {
        return res.status(401).json({ error: "Not authenticated" });
      }
      const goals = await storage.getGoals(req.user.id);
      res.json(goals);
    } catch (error) {
      res.status(500).json({ error: "Failed to get goals" });
    }
  });

  app.post("/api/goals", async (req, res) => {
    try {
      if (!req.isAuthenticated()) {
        return res.status(401).json({ error: "Not authenticated" });
      }

      const data = insertGoalSchema.parse({ ...req.body, userId: req.user.id });
      const goal = await storage.createGoal(data);
      res.json(goal);
    } catch (error) {
      res.status(400).json({ error: "Invalid goal data" });
    }
  });

  app.patch("/api/goals/:id", async (req, res) => {
    try {
      if (!req.isAuthenticated()) {
        return res.status(401).json({ error: "Not authenticated" });
      }
      const { id } = req.params;
      const updates = req.body;
      const goal = await storage.updateGoal(id, updates);
      if (!goal) {
        return res.status(404).json({ error: "Goal not found" });
      }
      res.json(goal);
    } catch (error) {
      res.status(400).json({ error: "Failed to update goal" });
    }
  });

  app.delete("/api/goals/:id", async (req, res) => {
    try {
      if (!req.isAuthenticated()) {
        return res.status(401).json({ error: "Not authenticated" });
      }
      const { id } = req.params;
      const deleted = await storage.deleteGoal(id);
      if (!deleted) {
        return res.status(404).json({ error: "Goal not found" });
      }
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to delete goal" });
    }
  });

  // Journal routes
  app.get("/api/journal", async (req, res) => {
    try {
      if (!req.isAuthenticated()) {
        return res.status(401).json({ error: "Not authenticated" });
      }
      const entries = await storage.getJournalEntries(req.user.id);
      res.json(entries);
    } catch (error) {
      res.status(500).json({ error: "Failed to get journal entries" });
    }
  });

  app.post("/api/journal", async (req, res) => {
    try {
      if (!req.isAuthenticated()) {
        return res.status(401).json({ error: "Not authenticated" });
      }

      const data = insertJournalEntrySchema.parse({ ...req.body, userId: req.user.id });
      const entry = await storage.createJournalEntry(data);
      res.json(entry);
    } catch (error) {
      res.status(400).json({ error: "Invalid journal entry data" });
    }
  });

  // Progress routes
  app.get("/api/progress", async (req, res) => {
    try {
      if (!req.isAuthenticated()) {
        return res.status(401).json({ error: "Not authenticated" });
      }
      const entries = await storage.getProgressEntries(req.user.id);
      res.json(entries);
    } catch (error) {
      res.status(500).json({ error: "Failed to get progress entries" });
    }
  });

  app.post("/api/progress", async (req, res) => {
    try {
      if (!req.isAuthenticated()) {
        return res.status(401).json({ error: "Not authenticated" });
      }

      const data = insertProgressEntrySchema.parse({ ...req.body, userId: req.user.id });
      const entry = await storage.createProgressEntry(data);
      res.json(entry);
    } catch (error) {
      res.status(400).json({ error: "Invalid progress entry data" });
    }
  });

  // Insights routes
  app.get("/api/insights", async (req, res) => {
    try {
      if (!req.isAuthenticated()) {
        return res.status(401).json({ error: "Not authenticated" });
      }
      const insights = await storage.getInsights(req.user.id);
      res.json(insights);
    } catch (error) {
      res.status(500).json({ error: "Failed to get insights" });
    }
  });

  app.post("/api/insights", async (req, res) => {
    try {
      if (!req.isAuthenticated()) {
        return res.status(401).json({ error: "Not authenticated" });
      }

      const data = insertInsightSchema.parse({ ...req.body, userId: req.user.id });
      const insight = await storage.createInsight(data);
      res.json(insight);
    } catch (error) {
      res.status(400).json({ error: "Invalid insight data" });
    }
  });

  // Today Tasks routes
  app.get("/api/today-tasks", async (req, res) => {
    try {
      if (!req.isAuthenticated()) {
        return res.status(401).json({ error: "Not authenticated" });
      }
      const tasks = await storage.getTodayTasks(req.user.id);
      res.json(tasks);
    } catch (error) {
      res.status(500).json({ error: "Failed to get today tasks" });
    }
  });

  app.post("/api/today-tasks", async (req, res) => {
    try {
      if (!req.isAuthenticated()) {
        return res.status(401).json({ error: "Not authenticated" });
      }

      const data = insertTodayTaskSchema.parse({ ...req.body, userId: req.user.id });
      const task = await storage.createTodayTask(data);
      res.json(task);
    } catch (error) {
      res.status(400).json({ error: "Invalid task data" });
    }
  });

  app.patch("/api/today-tasks/:id", async (req, res) => {
    try {
      if (!req.isAuthenticated()) {
        return res.status(401).json({ error: "Not authenticated" });
      }
      const { id } = req.params;
      const updates = req.body;
      const task = await storage.updateTodayTask(id, updates);
      if (!task) {
        return res.status(404).json({ error: "Task not found" });
      }
      res.json(task);
    } catch (error) {
      res.status(400).json({ error: "Failed to update task" });
    }
  });

  app.delete("/api/today-tasks/:id", async (req, res) => {
    try {
      if (!req.isAuthenticated()) {
        return res.status(401).json({ error: "Not authenticated" });
      }
      const { id } = req.params;
      const deleted = await storage.deleteTodayTask(id);
      if (!deleted) {
        return res.status(404).json({ error: "Task not found" });
      }
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to delete task" });
    }
  });

  // Social Posts routes
  app.get("/api/social-posts", async (req, res) => {
    try {
      if (!req.isAuthenticated()) {
        return res.status(401).json({ error: "Not authenticated" });
      }
      const posts = await storage.getSocialPosts(req.user.id);
      res.json(posts);
    } catch (error) {
      res.status(500).json({ error: "Failed to get social posts" });
    }
  });

  app.post("/api/social-posts", async (req, res) => {
    try {
      if (!req.isAuthenticated()) {
        return res.status(401).json({ error: "Not authenticated" });
      }

      const data = insertSocialPostSchema.parse({ ...req.body, userId: req.user.id });
      const post = await storage.createSocialPost(data);
      res.json(post);
    } catch (error) {
      res.status(400).json({ error: "Invalid post data" });
    }
  });

  app.post("/api/social-posts/:id/like", async (req, res) => {
    try {
      if (!req.isAuthenticated()) {
        return res.status(401).json({ error: "Not authenticated" });
      }
      const { id } = req.params;
      const post = await storage.likeSocialPost(id);
      if (!post) {
        return res.status(404).json({ error: "Post not found" });
      }
      res.json(post);
    } catch (error) {
      res.status(500).json({ error: "Failed to like post" });
    }
  });

  // Integration routes
  app.get("/api/integrations", requireAuth, getIntegrations);
  app.post("/api/integrations/connect", requireAuth, connectIntegration);

  // Data deletion callback (required for Facebook integration)
  app.post("/data-deletion-callback", handleDataDeletionCallback);
  app.get("/data-deletion-status", getDataDeletionStatus);

  // Register integration routes
  registerInsightRoutes(app);
  registerIntegrationRoutes(app);
  registerAuthRoutes(app);

  // Privacy policy route for OAuth compliance
  app.get("/privacy-policy", (req, res) => {
    res.redirect("/#/privacy-policy");
  });

  const httpServer = createServer(app);
  return httpServer;
}
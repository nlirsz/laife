import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { 
  insertLifeAreaSchema, 
  insertGoalSchema, 
  insertJournalEntrySchema, 
  insertProgressEntrySchema,
  insertInsightSchema,
  insertTodayTaskSchema
} from "@shared/schema";
import { registerIntegrationRoutes } from "./routes/integrations";

export async function registerRoutes(app: Express): Promise<Server> {
  // Get current user (for demo purposes, we'll use the default user)
  app.get("/api/user", async (req, res) => {
    try {
      const user = await storage.getUserByUsername("demo");
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }
      res.json(user);
    } catch (error) {
      res.status(500).json({ error: "Failed to get user" });
    }
  });

  // Life Areas routes
  app.get("/api/life-areas", async (req, res) => {
    try {
      const user = await storage.getUserByUsername("demo");
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }
      const lifeAreas = await storage.getLifeAreas(user.id);
      res.json(lifeAreas);
    } catch (error) {
      res.status(500).json({ error: "Failed to get life areas" });
    }
  });

  app.post("/api/life-areas", async (req, res) => {
    try {
      const user = await storage.getUserByUsername("demo");
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }
      
      const data = insertLifeAreaSchema.parse({ ...req.body, userId: user.id });
      const lifeArea = await storage.createLifeArea(data);
      res.json(lifeArea);
    } catch (error) {
      res.status(400).json({ error: "Invalid life area data" });
    }
  });

  app.patch("/api/life-areas/:id", async (req, res) => {
    try {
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
      const user = await storage.getUserByUsername("demo");
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }
      const goals = await storage.getGoals(user.id);
      res.json(goals);
    } catch (error) {
      res.status(500).json({ error: "Failed to get goals" });
    }
  });

  app.post("/api/goals", async (req, res) => {
    try {
      const user = await storage.getUserByUsername("demo");
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }
      
      const data = insertGoalSchema.parse({ ...req.body, userId: user.id });
      const goal = await storage.createGoal(data);
      res.json(goal);
    } catch (error) {
      res.status(400).json({ error: "Invalid goal data" });
    }
  });

  app.patch("/api/goals/:id", async (req, res) => {
    try {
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
      const user = await storage.getUserByUsername("demo");
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }
      const entries = await storage.getJournalEntries(user.id);
      res.json(entries);
    } catch (error) {
      res.status(500).json({ error: "Failed to get journal entries" });
    }
  });

  app.post("/api/journal", async (req, res) => {
    try {
      const user = await storage.getUserByUsername("demo");
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }
      
      const data = insertJournalEntrySchema.parse({ ...req.body, userId: user.id });
      const entry = await storage.createJournalEntry(data);
      res.json(entry);
    } catch (error) {
      res.status(400).json({ error: "Invalid journal entry data" });
    }
  });

  // Progress routes
  app.get("/api/progress", async (req, res) => {
    try {
      const user = await storage.getUserByUsername("demo");
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }
      const entries = await storage.getProgressEntries(user.id);
      res.json(entries);
    } catch (error) {
      res.status(500).json({ error: "Failed to get progress entries" });
    }
  });

  app.post("/api/progress", async (req, res) => {
    try {
      const user = await storage.getUserByUsername("demo");
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }
      
      const data = insertProgressEntrySchema.parse({ ...req.body, userId: user.id });
      const entry = await storage.createProgressEntry(data);
      res.json(entry);
    } catch (error) {
      res.status(400).json({ error: "Invalid progress entry data" });
    }
  });

  // Insights routes
  app.get("/api/insights", async (req, res) => {
    try {
      const user = await storage.getUserByUsername("demo");
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }
      const insights = await storage.getInsights(user.id);
      res.json(insights);
    } catch (error) {
      res.status(500).json({ error: "Failed to get insights" });
    }
  });

  app.post("/api/insights", async (req, res) => {
    try {
      const user = await storage.getUserByUsername("demo");
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }
      
      const data = insertInsightSchema.parse({ ...req.body, userId: user.id });
      const insight = await storage.createInsight(data);
      res.json(insight);
    } catch (error) {
      res.status(400).json({ error: "Invalid insight data" });
    }
  });

  // Today Tasks routes
  app.get("/api/today-tasks", async (req, res) => {
    try {
      const user = await storage.getUserByUsername("demo");
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }
      const tasks = await storage.getTodayTasks(user.id);
      res.json(tasks);
    } catch (error) {
      res.status(500).json({ error: "Failed to get today tasks" });
    }
  });

  app.post("/api/today-tasks", async (req, res) => {
    try {
      const user = await storage.getUserByUsername("demo");
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }
      
      const data = insertTodayTaskSchema.parse({ ...req.body, userId: user.id });
      const task = await storage.createTodayTask(data);
      res.json(task);
    } catch (error) {
      res.status(400).json({ error: "Invalid task data" });
    }
  });

  app.patch("/api/today-tasks/:id", async (req, res) => {
    try {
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

  // Register integration routes
  registerIntegrationRoutes(app);

  const httpServer = createServer(app);
  return httpServer;
}

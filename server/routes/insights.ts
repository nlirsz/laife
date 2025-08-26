
import type { Express } from "express";
import { requireAuth, AuthenticatedRequest } from "../middleware/auth";
import { storage } from "../storage";
import { insertInsightSchema } from "@shared/schema";

export function registerInsightRoutes(app: Express) {
  // Get all insights for a user
  app.get("/api/insights", requireAuth, async (req: AuthenticatedRequest, res) => {
    try {
      const insights = await storage.getInsights(req.user.id);
      res.json(insights);
    } catch (error) {
      console.error("Failed to get insights:", error);
      res.status(500).json({ error: "Failed to get insights" });
    }
  });

  // Create a new insight
  app.post("/api/insights", requireAuth, async (req: AuthenticatedRequest, res) => {
    try {
      const data = insertInsightSchema.parse({ ...req.body, userId: req.user.id });
      const insight = await storage.createInsight(data);
      res.json(insight);
    } catch (error) {
      console.error("Failed to create insight:", error);
      res.status(400).json({ error: "Invalid insight data" });
    }
  });

  // Generate AI insight
  app.post("/api/insights/generate", requireAuth, async (req: AuthenticatedRequest, res) => {
    try {
      // Get user's data for context
      const [lifeAreas, goals, journalEntries, progressEntries] = await Promise.all([
        storage.getLifeAreas(req.user.id),
        storage.getGoals(req.user.id),
        storage.getJournalEntries(req.user.id),
        storage.getProgressEntries(req.user.id)
      ]);

      // Generate insight based on user data
      const userData = {
        lifeAreas,
        goals,
        journalEntries: journalEntries.slice(0, 10), // Recent entries
        progressEntries: progressEntries.slice(0, 10)
      };

      // Simple insight generation logic (can be enhanced with AI later)
      const insights = generateBasicInsights(userData);
      const randomInsight = insights[Math.floor(Math.random() * insights.length)];

      const data = insertInsightSchema.parse({
        ...randomInsight,
        userId: req.user.id
      });

      const insight = await storage.createInsight(data);
      res.json(insight);
    } catch (error) {
      console.error("Failed to generate insight:", error);
      res.status(500).json({ error: "Failed to generate insight" });
    }
  });

  // Share insight
  app.post("/api/insights/:id/share", requireAuth, async (req: AuthenticatedRequest, res) => {
    try {
      const { id } = req.params;
      const insight = await storage.getInsights(req.user.id);
      const targetInsight = insight.find(i => i.id === id);
      
      if (!targetInsight) {
        return res.status(404).json({ error: "Insight not found" });
      }

      // For now, just return success - in a real app you'd implement sharing logic
      res.json({ success: true, message: "Insight shared successfully" });
    } catch (error) {
      console.error("Failed to share insight:", error);
      res.status(500).json({ error: "Failed to share insight" });
    }
  });
}

function generateBasicInsights(userData: any) {
  const insights = [
    {
      title: "Weekly Progress Review",
      content: "You've made great progress this week! Your consistency in journaling shows strong self-reflection habits.",
      type: "progress",
      color: "blue",
      icon: "chart-line"
    },
    {
      title: "Goal Achievement Pattern",
      content: "Your goal completion rate is highest on weekdays. Consider scheduling important tasks during these peak performance days.",
      type: "pattern",
      color: "success",
      icon: "trending-up"
    },
    {
      title: "Life Balance Insight",
      content: "You're showing strong dedication to your goals. Remember to maintain balance across all life areas for sustained growth.",
      type: "balance",
      color: "purple",
      icon: "lightbulb"
    },
    {
      title: "Productivity Boost",
      content: "Your journal entries reveal peak creativity in the morning hours. Try scheduling important creative work during this time.",
      type: "productivity",
      color: "blue",
      icon: "lightbulb"
    }
  ];

  return insights;
}

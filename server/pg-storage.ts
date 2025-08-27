import { drizzle } from "drizzle-orm/neon-http";
import { neon } from "@neondatabase/serverless";
import { eq, desc, sql } from "drizzle-orm";
import {
  users,
  lifeAreas,
  goals,
  journalEntries,
  progressEntries,
  insights,
  todayTasks,
  socialPosts,
  type User, type InsertUser,
  type LifeArea, type InsertLifeArea,
  type Goal, type InsertGoal,
  type JournalEntry, type InsertJournalEntry,
  type ProgressEntry, type InsertProgressEntry,
  type Insight, type InsertInsight,
  type TodayTask, type InsertTodayTask,
  type SocialPost, type InsertSocialPost
} from "@shared/schema";
import type { IStorage } from "./storage";

if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL must be set");
}

const sql = neon(process.env.DATABASE_URL);
const db = drizzle(sql);

export class PgStorage implements IStorage {
  // User methods
  async getUser(id: string): Promise<User | undefined> {
    const result = await db.select().from(users).where(eq(users.id, id)).limit(1);
    return result[0];
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const result = await db.select().from(users).where(eq(users.username, username)).limit(1);
    return result[0];
  }

  async getUserByEmail(email: string): Promise<User | null> {
    const result = await db.select().from(users).where(eq(users.email, email)).limit(1);
    return result[0] || null;
  }

  async getUserById(id: string): Promise<User | null> {
    const result = await db.select().from(users).where(eq(users.id, id)).limit(1);
    return result[0] || null;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const result = await db.insert(users).values(insertUser).returning();
    const user = result[0];
    
    // Create default life areas for new user
    await this.createDefaultLifeAreas(user.id);
    
    return user;
  }

  async updateUser(id: string, updates: Partial<User>): Promise<User | undefined> {
    const result = await db.update(users).set(updates).where(eq(users.id, id)).returning();
    return result[0];
  }

  async updateUserTokens(userId: string, tokens: {
    googleAccessToken?: string;
    googleRefreshToken?: string;
    spotifyAccessToken?: string;
    spotifyRefreshToken?: string;
    steamApiKey?: string;
    steamId?: string;
    steamProfile?: string;
    stravaAccessToken?: string;
    stravaRefreshToken?: string;
    instagramAccessToken?: string;
    instagramUserId?: string;
  }) {
    // Filter out undefined values to prevent overwriting existing data
    const cleanTokens = Object.fromEntries(
      Object.entries(tokens).filter(([_, value]) => value !== undefined)
    );
    
    console.log(`Updating tokens for user ${userId}:`, Object.keys(cleanTokens));
    
    if (Object.keys(cleanTokens).length > 0) {
      await db.update(users).set(cleanTokens).where(eq(users.id, userId));
      console.log(`Successfully updated tokens for user ${userId}`);
    }
  }

  private async createDefaultLifeAreas(userId: string) {
    const defaultAreas = [
      { name: "Saúde", icon: "heart", color: "green", score: 75, weeklyChange: 5, activeGoals: 2 },
      { name: "Carreira", icon: "briefcase", color: "blue", score: 68, weeklyChange: 8, activeGoals: 3 },
      { name: "Relacionamentos", icon: "users", color: "purple", score: 82, weeklyChange: -1, activeGoals: 1 },
      { name: "Crescimento", icon: "brain", color: "orange", score: 91, weeklyChange: 12, activeGoals: 4 },
    ];

    for (const area of defaultAreas) {
      await db.insert(lifeAreas).values({
        userId,
        name: area.name,
        icon: area.icon,
        color: area.color,
        score: area.score,
        weeklyChange: area.weeklyChange,
        activeGoals: area.activeGoals,
      });
    }
  }

  // Life Areas methods
  async getLifeAreas(userId: string): Promise<LifeArea[]> {
    return await db.select().from(lifeAreas).where(eq(lifeAreas.userId, userId));
  }

  async createLifeArea(insertLifeArea: InsertLifeArea): Promise<LifeArea> {
    const result = await db.insert(lifeAreas).values(insertLifeArea).returning();
    return result[0];
  }

  async updateLifeArea(id: string, updates: Partial<LifeArea>): Promise<LifeArea | undefined> {
    const result = await db.update(lifeAreas).set(updates).where(eq(lifeAreas.id, id)).returning();
    return result[0];
  }

  // Goals methods
  async getGoals(userId: string): Promise<Goal[]> {
    return await db.select().from(goals).where(eq(goals.userId, userId)).orderBy(desc(goals.createdAt));
  }

  async getGoalsByLifeArea(lifeAreaId: string): Promise<Goal[]> {
    return await db.select().from(goals).where(eq(goals.lifeAreaId, lifeAreaId));
  }

  async createGoal(insertGoal: InsertGoal): Promise<Goal> {
    const result = await db.insert(goals).values(insertGoal).returning();
    return result[0];
  }

  async updateGoal(id: string, updates: Partial<Goal>): Promise<Goal | undefined> {
    const result = await db.update(goals).set(updates).where(eq(goals.id, id)).returning();
    return result[0];
  }

  async deleteGoal(id: string): Promise<boolean> {
    const result = await db.delete(goals).where(eq(goals.id, id));
    return result.rowCount > 0;
  }

  // Journal methods
  async getJournalEntries(userId: string): Promise<JournalEntry[]> {
    return await db.select().from(journalEntries)
      .where(eq(journalEntries.userId, userId))
      .orderBy(desc(journalEntries.createdAt));
  }

  async createJournalEntry(insertEntry: InsertJournalEntry): Promise<JournalEntry> {
    const result = await db.insert(journalEntries).values(insertEntry).returning();
    return result[0];
  }

  async updateJournalEntry(id: string, updates: Partial<JournalEntry>): Promise<JournalEntry | undefined> {
    const result = await db.update(journalEntries).set(updates).where(eq(journalEntries.id, id)).returning();
    return result[0];
  }

  // Progress methods
  async getProgressEntries(userId: string): Promise<ProgressEntry[]> {
    return await db.select().from(progressEntries)
      .where(eq(progressEntries.userId, userId))
      .orderBy(desc(progressEntries.createdAt));
  }

  async createProgressEntry(insertEntry: InsertProgressEntry): Promise<ProgressEntry> {
    const result = await db.insert(progressEntries).values(insertEntry).returning();
    return result[0];
  }

  // Insights methods
  async getInsights(userId: string): Promise<Insight[]> {
    return await db.select().from(insights)
      .where(eq(insights.userId, userId))
      .orderBy(desc(insights.createdAt));
  }

  async createInsight(insertInsight: InsertInsight): Promise<Insight> {
    const result = await db.insert(insights).values(insertInsight).returning();
    return result[0];
  }

  // Today Tasks methods
  async getTodayTasks(userId: string): Promise<TodayTask[]> {
    return await db.select().from(todayTasks)
      .where(eq(todayTasks.userId, userId))
      .orderBy(todayTasks.createdAt);
  }

  async createTodayTask(insertTask: InsertTodayTask): Promise<TodayTask> {
    const result = await db.insert(todayTasks).values(insertTask).returning();
    return result[0];
  }

  async updateTodayTask(id: string, updates: Partial<TodayTask>): Promise<TodayTask | undefined> {
    const result = await db.update(todayTasks).set(updates).where(eq(todayTasks.id, id)).returning();
    return result[0];
  }

  async deleteTodayTask(id: string): Promise<boolean> {
    const result = await db.delete(todayTasks).where(eq(todayTasks.id, id));
    return result.rowCount > 0;
  }

  // Social Posts methods
  async getSocialPosts(userId: string): Promise<SocialPost[]> {
    return await db.select().from(socialPosts)
      .where(eq(socialPosts.userId, userId))
      .orderBy(desc(socialPosts.createdAt));
  }

  async createSocialPost(insertPost: InsertSocialPost): Promise<SocialPost> {
    const result = await db.insert(socialPosts).values(insertPost).returning();
    return result[0];
  }

  async likeSocialPost(postId: string): Promise<SocialPost | undefined> {
    const result = await db.update(socialPosts)
      .set({ likes: sql`${socialPosts.likes} + 1` })
      .where(eq(socialPosts.id, postId))
      .returning();
    return result[0];
  }
}
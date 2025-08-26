import {
  type User, type InsertUser,
  type LifeArea, type InsertLifeArea,
  type Goal, type InsertGoal,
  type JournalEntry, type InsertJournalEntry,
  type ProgressEntry, type InsertProgressEntry,
  type Insight, type InsertInsight,
  type TodayTask, type InsertTodayTask,
  type SocialPost, type InsertSocialPost
} from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // User methods
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: string, updates: Partial<User>): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | null>;
  getUserById(id: string): Promise<User | null>;
  updateUserTokens(userId: string, tokens: {
    googleAccessToken?: string;
    googleRefreshToken?: string;
    spotifyAccessToken?: string;
    spotifyRefreshToken?: string;
    steamApiKey?: string;
    steamId?: string;
    stravaAccessToken?: string;
    stravaRefreshToken?: string;
  });

  // Life Areas methods
  getLifeAreas(userId: string): Promise<LifeArea[]>;
  createLifeArea(lifeArea: InsertLifeArea): Promise<LifeArea>;
  updateLifeArea(id: string, updates: Partial<LifeArea>): Promise<LifeArea | undefined>;

  // Goals methods
  getGoals(userId: string): Promise<Goal[]>;
  getGoalsByLifeArea(lifeAreaId: string): Promise<Goal[]>;
  createGoal(goal: InsertGoal): Promise<Goal>;
  updateGoal(id: string, updates: Partial<Goal>): Promise<Goal | undefined>;
  deleteGoal(id: string): Promise<boolean>;

  // Journal methods
  getJournalEntries(userId: string): Promise<JournalEntry[]>;
  createJournalEntry(entry: InsertJournalEntry): Promise<JournalEntry>;
  updateJournalEntry(id: string, updates: Partial<JournalEntry>): Promise<JournalEntry | undefined>;

  // Progress methods
  getProgressEntries(userId: string): Promise<ProgressEntry[]>;
  createProgressEntry(entry: InsertProgressEntry): Promise<ProgressEntry>;

  // Insights methods
  getInsights(userId: string): Promise<Insight[]>;
  createInsight(insight: InsertInsight): Promise<Insight>;

  // Today Tasks methods
  getTodayTasks(userId: string): Promise<TodayTask[]>;
  createTodayTask(task: InsertTodayTask): Promise<TodayTask>;
  updateTodayTask(id: string, updates: Partial<TodayTask>): Promise<TodayTask | undefined>;
  deleteTodayTask(id: string): Promise<boolean>;

  // Social Posts methods
  getSocialPosts(userId: string): Promise<SocialPost[]>;
  createSocialPost(post: InsertSocialPost): Promise<SocialPost>;
  likeSocialPost(postId: string): Promise<SocialPost | undefined>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private lifeAreas: Map<string, LifeArea>;
  private goals: Map<string, Goal>;
  private journalEntries: Map<string, JournalEntry>;
  private progressEntries: Map<string, ProgressEntry>;
  private insights: Map<string, Insight>;
  private todayTasks: Map<string, TodayTask>;
  private socialPosts: Map<string, SocialPost>;

  constructor() {
    this.users = new Map();
    this.lifeAreas = new Map();
    this.goals = new Map();
    this.journalEntries = new Map();
    this.progressEntries = new Map();
    this.insights = new Map();
    this.todayTasks = new Map();
    this.socialPosts = new Map();

    // Initialize with a demo user and data
    this.initializeDefaultData();
  }

  private initializeDefaultData() {
    const userId = randomUUID();
    const user: User = {
      id: userId,
      username: "demo",
      name: "Alex",
      email: "alex@example.com",
      streak: 12,
      goalsCompletedThisMonth: 8,
      createdAt: new Date(),
      googleAccessToken: undefined,
      googleRefreshToken: undefined,
      spotifyAccessToken: undefined,
      spotifyRefreshToken: undefined,
      steamApiKey: undefined,
      steamId: undefined,
      stravaAccessToken: undefined,
      stravaRefreshToken: undefined,
    };
    this.users.set(userId, user);

    // Create default life areas
    const defaultLifeAreas = [
      { name: "Health", icon: "heart", color: "success", score: 87, weeklyChange: 5, activeGoals: 3 },
      { name: "Career", icon: "briefcase", color: "primary", score: 74, weeklyChange: 12, activeGoals: 5 },
      { name: "Relationships", icon: "users", color: "purple", score: 91, weeklyChange: 3, activeGoals: 2 },
      { name: "Personal Growth", icon: "brain", color: "orange", score: 68, weeklyChange: -2, activeGoals: 4 },
    ];

    defaultLifeAreas.forEach(area => {
      const lifeAreaId = randomUUID();
      const lifeArea: LifeArea = {
        id: lifeAreaId,
        userId,
        name: area.name,
        icon: area.icon,
        color: area.color,
        score: area.score,
        weeklyChange: area.weeklyChange,
        activeGoals: area.activeGoals,
        lastUpdated: new Date(),
      };
      this.lifeAreas.set(lifeAreaId, lifeArea);
    });

    // Create some default insights
    const defaultInsights = [
      {
        title: "Weekly Pattern Detected",
        content: "Your productivity peaks on Tuesday and Wednesday. Consider scheduling important tasks during these days.",
        type: "pattern",
        icon: "lightbulb",
        color: "blue",
      },
      {
        title: "Growth Opportunity",
        content: "You've been consistent with health goals. Consider setting a stretch goal to maintain momentum.",
        type: "growth",
        icon: "chart-line",
        color: "success",
      },
    ];

    defaultInsights.forEach(insight => {
      const insightId = randomUUID();
      const insightEntry: Insight = {
        id: insightId,
        userId,
        title: insight.title,
        content: insight.content,
        type: insight.type,
        icon: insight.icon,
        color: insight.color,
        isShared: false,
        createdAt: new Date(),
      };
      this.insights.set(insightId, insightEntry);
    });

    // Create some default today tasks
    const defaultTasks = [
      { title: "Complete morning workout", completed: false },
      { title: "Read for 30 minutes", completed: true },
      { title: "Call mom", completed: false },
    ];

    defaultTasks.forEach(task => {
      const taskId = randomUUID();
      const todayTask: TodayTask = {
        id: taskId,
        userId,
        title: task.title,
        completed: task.completed,
        lifeAreaId: null,
        createdAt: new Date(),
      };
      this.todayTasks.set(taskId, todayTask);
    });
  }

  // User methods
  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(user => user.username === username);
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = {
      ...insertUser,
      id,
      streak: 0,
      goalsCompletedThisMonth: 0,
      createdAt: new Date(),
      googleAccessToken: undefined,
      googleRefreshToken: undefined,
      spotifyAccessToken: undefined,
      spotifyRefreshToken: undefined,
      steamApiKey: undefined,
      steamId: undefined,
      stravaAccessToken: undefined,
      stravaRefreshToken: undefined,
    };
    this.users.set(id, user);
    return user;
  }

  async updateUser(id: string, updates: Partial<User>): Promise<User | undefined> {
    const user = this.users.get(id);
    if (!user) return undefined;
    const updatedUser = { ...user, ...updates };
    this.users.set(id, updatedUser);
    return updatedUser;
  }

  async getUserByEmail(email: string): Promise<User | null> {
    return Array.from(this.users.values()).find(user => user.email === email) || null;
  }

  async getUserById(id: string): Promise<User | null> {
    const user = this.users.get(id);
    return user ? user : null;
  }

  async updateUserTokens(userId: string, tokens: {
    googleAccessToken?: string;
    googleRefreshToken?: string;
    spotifyAccessToken?: string;
    spotifyRefreshToken?: string;
    steamApiKey?: string;
    steamId?: string;
    stravaAccessToken?: string;
    stravaRefreshToken?: string;
  }) {
    const user = this.users.get(userId);
    if (!user) return;
    const updatedUser = { ...user, ...tokens };
    this.users.set(userId, updatedUser);
  }

  // Life Areas methods
  async getLifeAreas(userId: string): Promise<LifeArea[]> {
    return Array.from(this.lifeAreas.values()).filter(area => area.userId === userId);
  }

  async createLifeArea(insertLifeArea: InsertLifeArea): Promise<LifeArea> {
    const id = randomUUID();
    const lifeArea: LifeArea = {
      ...insertLifeArea,
      id,
      score: insertLifeArea.score ?? 0,
      weeklyChange: insertLifeArea.weeklyChange ?? 0,
      activeGoals: insertLifeArea.activeGoals ?? 0,
      lastUpdated: new Date()
    };
    this.lifeAreas.set(id, lifeArea);
    return lifeArea;
  }

  async updateLifeArea(id: string, updates: Partial<LifeArea>): Promise<LifeArea | undefined> {
    const lifeArea = this.lifeAreas.get(id);
    if (!lifeArea) return undefined;
    const updatedLifeArea = { ...lifeArea, ...updates, lastUpdated: new Date() };
    this.lifeAreas.set(id, updatedLifeArea);
    return updatedLifeArea;
  }

  // Goals methods
  async getGoals(userId: string): Promise<Goal[]> {
    return Array.from(this.goals.values()).filter(goal => goal.userId === userId);
  }

  async getGoalsByLifeArea(lifeAreaId: string): Promise<Goal[]> {
    return Array.from(this.goals.values()).filter(goal => goal.lifeAreaId === lifeAreaId);
  }

  async createGoal(insertGoal: InsertGoal): Promise<Goal> {
    const id = randomUUID();
    const goal: Goal = {
      ...insertGoal,
      id,
      description: insertGoal.description ?? null,
      status: insertGoal.status ?? 'active',
      targetValue: insertGoal.targetValue ?? null,
      currentValue: insertGoal.currentValue ?? 0,
      unit: insertGoal.unit ?? null,
      dueDate: insertGoal.dueDate ?? null,
      createdAt: new Date(),
      completedAt: null
    };
    this.goals.set(id, goal);
    return goal;
  }

  async updateGoal(id: string, updates: Partial<Goal>): Promise<Goal | undefined> {
    const goal = this.goals.get(id);
    if (!goal) return undefined;
    const updatedGoal = { ...goal, ...updates };
    if (updates.status === 'completed' && !goal.completedAt) {
      updatedGoal.completedAt = new Date();
    }
    this.goals.set(id, updatedGoal);
    return updatedGoal;
  }

  async deleteGoal(id: string): Promise<boolean> {
    return this.goals.delete(id);
  }

  // Journal methods
  async getJournalEntries(userId: string): Promise<JournalEntry[]> {
    return Array.from(this.journalEntries.values())
      .filter(entry => entry.userId === userId)
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }

  async createJournalEntry(insertEntry: InsertJournalEntry): Promise<JournalEntry> {
    const id = randomUUID();
    const entry: JournalEntry = {
      ...insertEntry,
      id,
      mood: insertEntry.mood ?? null,
      tags: insertEntry.tags ?? null,
      isPrivate: insertEntry.isPrivate ?? true,
      createdAt: new Date()
    };
    this.journalEntries.set(id, entry);
    return entry;
  }

  async updateJournalEntry(id: string, updates: Partial<JournalEntry>): Promise<JournalEntry | undefined> {
    const entry = this.journalEntries.get(id);
    if (!entry) return undefined;
    const updatedEntry = { ...entry, ...updates };
    this.journalEntries.set(id, updatedEntry);
    return updatedEntry;
  }

  // Progress methods
  async getProgressEntries(userId: string): Promise<ProgressEntry[]> {
    return Array.from(this.progressEntries.values())
      .filter(entry => entry.userId === userId)
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }

  async createProgressEntry(insertEntry: InsertProgressEntry): Promise<ProgressEntry> {
    const id = randomUUID();
    const entry: ProgressEntry = {
      ...insertEntry,
      id,
      description: insertEntry.description ?? null,
      value: insertEntry.value ?? null,
      lifeAreaId: insertEntry.lifeAreaId ?? null,
      goalId: insertEntry.goalId ?? null,
      createdAt: new Date()
    };
    this.progressEntries.set(id, entry);
    return entry;
  }

  // Insights methods
  async getInsights(userId: string): Promise<Insight[]> {
    return Array.from(this.insights.values())
      .filter(insight => insight.userId === userId)
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }

  async createInsight(insertInsight: InsertInsight): Promise<Insight> {
    const id = randomUUID();
    const insight: Insight = {
      ...insertInsight,
      id,
      isShared: insertInsight.isShared ?? false,
      createdAt: new Date()
    };
    this.insights.set(id, insight);
    return insight;
  }

  // Today Tasks methods
  async getTodayTasks(userId: string): Promise<TodayTask[]> {
    return Array.from(this.todayTasks.values())
      .filter(task => task.userId === userId)
      .sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime());
  }

  async createTodayTask(insertTask: InsertTodayTask): Promise<TodayTask> {
    const id = randomUUID();
    const task: TodayTask = {
      ...insertTask,
      id,
      completed: insertTask.completed ?? false,
      lifeAreaId: insertTask.lifeAreaId ?? null,
      createdAt: new Date()
    };
    this.todayTasks.set(id, task);
    return task;
  }

  async updateTodayTask(id: string, updates: Partial<TodayTask>): Promise<TodayTask | undefined> {
    const task = this.todayTasks.get(id);
    if (!task) return undefined;
    const updatedTask = { ...task, ...updates };
    this.todayTasks.set(id, updatedTask);
    return updatedTask;
  }

  async deleteTodayTask(id: string): Promise<boolean> {
    return this.todayTasks.delete(id);
  }

  // Social Posts methods
  async getSocialPosts(userId: string): Promise<SocialPost[]> {
    return Array.from(this.socialPosts.values())
      .filter(post => post.userId === userId)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  async createSocialPost(post: InsertSocialPost): Promise<SocialPost> {
    const id = randomUUID();
    const newPost: SocialPost = {
      id,
      ...post,
      likes: 0,
      comments: 0,
      createdAt: new Date(),
    };
    this.socialPosts.set(id, newPost);
    return newPost;
  }

  async likeSocialPost(postId: string): Promise<SocialPost | undefined> {
    const post = this.socialPosts.get(postId);
    if (post) {
      const updatedPost = { ...post, likes: post.likes + 1 };
      this.socialPosts.set(postId, updatedPost);
      return updatedPost;
    }
    return undefined;
  }
}

import { PgStorage } from "./pg-storage";

export const storage = process.env.DATABASE_URL ? new PgStorage() : new MemStorage();
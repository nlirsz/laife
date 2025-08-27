import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, boolean, timestamp, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  password: text("password"), // Optional for OAuth users
  streak: integer("streak").default(0),
  goalsCompletedThisMonth: integer("goals_completed_this_month").default(0),
  // API Tokens
  googleAccessToken: text("google_access_token"),
  googleRefreshToken: text("google_refresh_token"),
  spotifyAccessToken: text("spotify_access_token"),
  spotifyRefreshToken: text("spotify_refresh_token"),
  steamApiKey: text("steam_api_key"),
  steamId: text("steam_id"),
  stravaAccessToken: text("strava_access_token"),
  stravaRefreshToken: text("strava_refresh_token"),
  createdAt: timestamp("created_at").default(sql`now()`),
});

export const lifeAreas = pgTable("life_areas", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id).notNull(),
  name: text("name").notNull(),
  icon: text("icon").notNull(),
  color: text("color").notNull(),
  score: integer("score").default(0),
  weeklyChange: integer("weekly_change").default(0),
  activeGoals: integer("active_goals").default(0),
  lastUpdated: timestamp("last_updated").default(sql`now()`),
});

export const goals = pgTable("goals", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id).notNull(),
  lifeAreaId: varchar("life_area_id").references(() => lifeAreas.id),
  title: text("title").notNull(),
  description: text("description"),
  type: text("type").notNull(), // 'intention' | 'goal'
  status: text("status").default('active'), // 'active' | 'completed' | 'paused'
  targetValue: integer("target_value"),
  currentValue: integer("current_value").default(0),
  unit: text("unit"),
  dueDate: timestamp("due_date"),
  createdAt: timestamp("created_at").default(sql`now()`),
  completedAt: timestamp("completed_at"),
});

export const journalEntries = pgTable("journal_entries", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id).notNull(),
  content: text("content").notNull(),
  imageUrl: text("image_url"),
  mood: text("mood"),
  tags: text("tags").array(),
  isPrivate: boolean("is_private").default(true),
  createdAt: timestamp("created_at").default(sql`now()`),
});

export const progressEntries = pgTable("progress_entries", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id).notNull(),
  lifeAreaId: varchar("life_area_id").references(() => lifeAreas.id),
  goalId: varchar("goal_id").references(() => goals.id),
  title: text("title").notNull(),
  description: text("description"),
  value: integer("value"),
  type: text("type").notNull(), // 'milestone' | 'progress' | 'achievement'
  createdAt: timestamp("created_at").default(sql`now()`),
});

export const insights = pgTable("insights", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id).notNull(),
  title: text("title").notNull(),
  content: text("content").notNull(),
  type: text("type").notNull(), // 'pattern' | 'growth' | 'recommendation'
  icon: text("icon").notNull(),
  color: text("color").notNull(),
  isShared: boolean("is_shared").default(false),
  createdAt: timestamp("created_at").default(sql`now()`),
});

export const todayTasks = pgTable("today_tasks", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id).notNull(),
  title: text("title").notNull(),
  completed: boolean("completed").default(false),
  lifeAreaId: varchar("life_area_id").references(() => lifeAreas.id),
  createdAt: timestamp("created_at").default(sql`now()`),
});

export const socialPosts = pgTable("social_posts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id).notNull(),
  content: text("content").notNull(),
  imageUrl: text("image_url"),
  location: text("location"),
  mood: text("mood"),
  likes: integer("likes").default(0),
  comments: integer("comments").default(0),
  createdAt: timestamp("created_at").default(sql`now()`),
});

// Insert schemas
export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
});

export const insertLifeAreaSchema = createInsertSchema(lifeAreas).omit({
  id: true,
  lastUpdated: true,
});

export const insertGoalSchema = createInsertSchema(goals).omit({
  id: true,
  createdAt: true,
  completedAt: true,
});

export const insertJournalEntrySchema = createInsertSchema(journalEntries).omit({
  id: true,
  createdAt: true,
});

export const insertProgressEntrySchema = createInsertSchema(progressEntries).omit({
  id: true,
  createdAt: true,
});

export const insertInsightSchema = createInsertSchema(insights).omit({
  id: true,
  createdAt: true,
});

export const insertTodayTaskSchema = createInsertSchema(todayTasks).omit({
  id: true,
  createdAt: true,
});

export const insertSocialPostSchema = createInsertSchema(socialPosts).omit({
  id: true,
  createdAt: true,
  likes: true,
  comments: true,
});

// Types
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;

export type LifeArea = typeof lifeAreas.$inferSelect;
export type InsertLifeArea = z.infer<typeof insertLifeAreaSchema>;

export type Goal = typeof goals.$inferSelect;
export type InsertGoal = z.infer<typeof insertGoalSchema>;

export type JournalEntry = typeof journalEntries.$inferSelect;
export type InsertJournalEntry = z.infer<typeof insertJournalEntrySchema>;

export type ProgressEntry = typeof progressEntries.$inferSelect;
export type InsertProgressEntry = z.infer<typeof insertProgressEntrySchema>;

export type Insight = typeof insights.$inferSelect;
export type InsertInsight = z.infer<typeof insertInsightSchema>;

export type TodayTask = typeof todayTasks.$inferSelect;
export type InsertTodayTask = z.infer<typeof insertTodayTaskSchema>;

export type SocialPost = typeof socialPosts.$inferSelect;
export type InsertSocialPost = z.infer<typeof insertSocialPostSchema>;

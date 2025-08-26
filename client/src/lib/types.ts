// Common types for the Life application
export interface ChartDataPoint {
  name: string;
  value: number;
  color?: string;
}

export interface ProgressData {
  current: number;
  target: number;
  percentage: number;
}

export interface TimeSeriesData {
  date: string;
  value: number;
  category?: string;
}

export interface NavigationItem {
  href: string;
  label: string;
  icon: string;
  testId: string;
}

export interface Achievement {
  id: string;
  name: string;
  description: string;
  icon: string;
  unlocked: boolean;
  unlockedAt?: Date;
  requirement?: string;
}

export interface LifeAreaStats {
  totalGoals: number;
  activeGoals: number;
  completedGoals: number;
  averageProgress: number;
  weeklyChange: number;
}

export interface DashboardStats {
  totalLifeAreas: number;
  overallBalance: number;
  streakDays: number;
  goalsThisMonth: number;
  journalEntries: number;
  insights: number;
}

export type MoodType = 'happy' | 'calm' | 'sad' | 'frustrated' | 'thoughtful' | 'tired';

export type GoalStatus = 'active' | 'completed' | 'paused';

export type GoalType = 'intention' | 'goal';

export type InsightType = 'pattern' | 'growth' | 'recommendation';

export type ProgressEntryType = 'milestone' | 'progress' | 'achievement';

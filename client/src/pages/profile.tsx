import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { 
  User as UserIcon, 
  Settings, 
  Trophy, 
  Calendar, 
  Target, 
  Flame,
  Download,
  Share
} from "lucide-react";
import { User, Goal } from "@shared/schema";

export default function Profile() {
  const { data: user, isLoading: userLoading } = useQuery<User>({
    queryKey: ["/api/user"],
  });

  const { data: goals } = useQuery<Goal[]>({
    queryKey: ["/api/goals"],
  });

  if (userLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500"></div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-slate-800 mb-4">Profile Not Found</h1>
          <p className="text-slate-600">Unable to load your profile information.</p>
        </div>
      </div>
    );
  }

  const completedGoals = goals?.filter(goal => goal.status === 'completed') || [];
  const activeGoals = goals?.filter(goal => goal.status === 'active') || [];

  const achievements = [
    { 
      name: "First Steps", 
      description: "Created your first goal", 
      icon: "🎯", 
      unlocked: goals && goals.length > 0,
      date: goals && goals.length > 0 ? goals[0].createdAt : null
    },
    { 
      name: "Streak Master", 
      description: "Maintained a 7-day streak", 
      icon: "🔥", 
      unlocked: user.streak >= 7,
      date: user.streak >= 7 ? new Date() : null
    },
    { 
      name: "Goal Crusher", 
      description: "Completed 5 goals", 
      icon: "🏆", 
      unlocked: completedGoals.length >= 5,
      date: completedGoals.length >= 5 ? new Date() : null
    },
    { 
      name: "Reflection Expert", 
      description: "Wrote 10 journal entries", 
      icon: "📝", 
      unlocked: false,
      date: null
    },
  ];

  const unlockedAchievements = achievements.filter(a => a.unlocked);

  return (
    <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 pb-24">
      <div className="mb-8">
        <div className="flex items-center space-x-3 mb-6">
          <UserIcon className="h-8 w-8 text-primary-500" />
          <div>
            <h1 className="text-3xl font-bold text-slate-800">Profile</h1>
            <p className="text-slate-600 mt-1">Your personal growth dashboard</p>
          </div>
        </div>

        {/* Profile Header */}
        <Card className="mb-8">
          <CardContent className="p-6">
            <div className="flex items-center space-x-6">
              <Avatar className="h-20 w-20">
                <AvatarFallback className="text-2xl bg-gradient-to-r from-primary-500 to-purple-500 text-white">
                  {user.name.charAt(0).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1">
                <h2 className="text-2xl font-bold text-slate-800" data-testid="text-user-name">
                  {user.name}
                </h2>
                <p className="text-slate-600" data-testid="text-user-email">
                  {user.email}
                </p>
                <div className="flex items-center space-x-4 mt-3">
                  <div className="flex items-center space-x-2">
                    <Flame className="h-4 w-4 text-orange-500" />
                    <span className="text-sm font-medium" data-testid="text-user-streak">
                      {user.streak} day streak
                    </span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Trophy className="h-4 w-4 text-yellow-500" />
                    <span className="text-sm font-medium" data-testid="text-goals-completed">
                      {user.goalsCompletedThisMonth} goals this month
                    </span>
                  </div>
                </div>
              </div>
              <Button variant="outline" data-testid="button-edit-profile">
                <Settings className="h-4 w-4 mr-2" />
                Edit Profile
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Statistics */}
        <div className="space-y-6">
          <h2 className="text-xl font-semibold text-slate-800">Statistics</h2>
          
          <div className="grid grid-cols-2 gap-4">
            <Card>
              <CardContent className="p-4 text-center">
                <Target className="h-8 w-8 text-primary-500 mx-auto mb-2" />
                <div className="text-2xl font-bold text-slate-800">{activeGoals.length}</div>
                <div className="text-sm text-slate-600">Active Goals</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4 text-center">
                <Trophy className="h-8 w-8 text-success-500 mx-auto mb-2" />
                <div className="text-2xl font-bold text-slate-800">{completedGoals.length}</div>
                <div className="text-sm text-slate-600">Completed Goals</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4 text-center">
                <Calendar className="h-8 w-8 text-orange-500 mx-auto mb-2" />
                <div className="text-2xl font-bold text-slate-800">
                  {new Date(user.createdAt).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}
                </div>
                <div className="text-sm text-slate-600">Member Since</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4 text-center">
                <Flame className="h-8 w-8 text-red-500 mx-auto mb-2" />
                <div className="text-2xl font-bold text-slate-800">{user.streak}</div>
                <div className="text-sm text-slate-600">Day Streak</div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Achievements */}
        <div className="space-y-6">
          <h2 className="text-xl font-semibold text-slate-800">Achievements</h2>
          
          <div className="space-y-3">
            {achievements.map((achievement, index) => (
              <Card 
                key={index} 
                className={achievement.unlocked ? "bg-gradient-to-r from-success-50 to-blue-50 border-success-200" : "opacity-60"}
              >
                <CardContent className="p-4">
                  <div className="flex items-center space-x-4">
                    <div className="text-2xl">{achievement.icon}</div>
                    <div className="flex-1">
                      <h3 className="font-medium text-slate-800" data-testid={`text-achievement-${index}`}>
                        {achievement.name}
                      </h3>
                      <p className="text-sm text-slate-600">{achievement.description}</p>
                      {achievement.unlocked && achievement.date && (
                        <p className="text-xs text-success-600 mt-1">
                          Unlocked {new Date(achievement.date).toLocaleDateString()}
                        </p>
                      )}
                    </div>
                    {achievement.unlocked && (
                      <Badge className="bg-success-500 hover:bg-success-600">
                        Unlocked
                      </Badge>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          <div className="text-center pt-4">
            <p className="text-sm text-slate-600 mb-4">
              {unlockedAchievements.length} of {achievements.length} achievements unlocked
            </p>
            <div className="flex justify-center space-x-4">
              <Button variant="outline" data-testid="button-export-data">
                <Download className="h-4 w-4 mr-2" />
                Export Data
              </Button>
              <Button variant="outline" data-testid="button-share-progress">
                <Share className="h-4 w-4 mr-2" />
                Share Progress
              </Button>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}

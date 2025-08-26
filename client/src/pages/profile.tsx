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
import { motion } from "framer-motion";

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
    <div className="min-h-screen bg-background">
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 pb-24">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8 text-center"
        >
          <h1 className="text-4xl font-semibold text-foreground mb-2">Perfil</h1>
          <p className="text-muted-foreground text-lg">Sua jornada de crescimento pessoal</p>
        </motion.div>

        {/* Profile Header */}
        <Card className="mb-8">
          <CardContent className="p-6">
            <div className="flex items-center space-x-6">
              <Avatar className="h-20 w-20">
                <AvatarFallback className="text-2xl bg-blue-600 text-white">
                  {user.name.charAt(0).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1">
                <h2 className="text-2xl font-semibold text-foreground" data-testid="text-user-name">
                  {user.name}
                </h2>
                <p className="text-muted-foreground" data-testid="text-user-email">
                  {user.email}
                </p>
                <div className="flex items-center space-x-4 mt-3">
                  <div className="flex items-center space-x-2">
                    <Flame className="h-4 w-4 text-orange-500" />
                    <span className="text-sm font-medium text-foreground" data-testid="text-user-streak">
                      {user.streak || 0} dias consecutivos
                    </span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Trophy className="h-4 w-4 text-yellow-500" />
                    <span className="text-sm font-medium text-foreground" data-testid="text-goals-completed">
                      {user.goalsCompletedThisMonth || 0} metas este mês
                    </span>
                  </div>
                </div>
              </div>
              <Button variant="outline" data-testid="button-edit-profile">
                <Settings className="h-4 w-4 mr-2" />
                Editar Perfil
              </Button>
            </div>
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Statistics */}
        <div className="space-y-6">
          <h2 className="text-xl font-semibold text-foreground">Estatísticas</h2>
          
          <div className="grid grid-cols-2 gap-4">
            <Card>
              <CardContent className="p-4 text-center">
                <Target className="h-8 w-8 text-blue-600 mx-auto mb-2" />
                <div className="text-2xl font-bold text-foreground">{activeGoals.length}</div>
                <div className="text-sm text-muted-foreground">Metas Ativas</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4 text-center">
                <Trophy className="h-8 w-8 text-green-600 mx-auto mb-2" />
                <div className="text-2xl font-bold text-foreground">{completedGoals.length}</div>
                <div className="text-sm text-muted-foreground">Metas Concluídas</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4 text-center">
                <Calendar className="h-8 w-8 text-orange-500 mx-auto mb-2" />
                <div className="text-2xl font-bold text-foreground">
                  {new Date(user.createdAt).toLocaleDateString('pt-BR', { month: 'short', year: 'numeric' })}
                </div>
                <div className="text-sm text-muted-foreground">Membro desde</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4 text-center">
                <Flame className="h-8 w-8 text-red-500 mx-auto mb-2" />
                <div className="text-2xl font-bold text-foreground">{user.streak}</div>
                <div className="text-sm text-muted-foreground">Dias Consecutivos</div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Achievements */}
        <div className="space-y-6">
          <h2 className="text-xl font-semibold text-foreground">Conquistas</h2>
          
          <div className="space-y-3">
            {achievements.map((achievement, index) => (
              <Card 
                key={index} 
                className={achievement.unlocked ? "bg-green-50 border-green-200 dark:bg-green-950 dark:border-green-800" : "opacity-60"}
              >
                <CardContent className="p-4">
                  <div className="flex items-center space-x-4">
                    <div className="text-2xl">{achievement.icon}</div>
                    <div className="flex-1">
                      <h3 className="font-medium text-foreground" data-testid={`text-achievement-${index}`}>
                        {achievement.name}
                      </h3>
                      <p className="text-sm text-muted-foreground">{achievement.description}</p>
                      {achievement.unlocked && achievement.date && (
                        <p className="text-xs text-green-600 mt-1">
                          Desbloqueado em {new Date(achievement.date).toLocaleDateString('pt-BR')}
                        </p>
                      )}
                    </div>
                    {achievement.unlocked && (
                      <Badge className="bg-green-600 hover:bg-green-700 text-white">
                        Desbloqueado
                      </Badge>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          <div className="text-center pt-4">
            <p className="text-sm text-muted-foreground mb-4">
              {unlockedAchievements.length} de {achievements.length} conquistas desbloqueadas
            </p>
            <div className="flex justify-center space-x-4">
              <Button variant="outline" data-testid="button-export-data">
                <Download className="h-4 w-4 mr-2" />
                Exportar Dados
              </Button>
              <Button variant="outline" data-testid="button-share-progress">
                <Share className="h-4 w-4 mr-2" />
                Compartilhar Progresso
              </Button>
            </div>
          </div>
        </div>
        </div>
      </main>
    </div>
  );
}

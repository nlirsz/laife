import { useQuery } from "@tanstack/react-query";
import { ProfileCard } from "@/components/ui/profile-card";
import { Masonry } from "@/components/ui/masonry";
import { MagicBento } from "@/components/ui/magic-bento";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Settings, 
  Trophy, 
  Calendar, 
  Target, 
  Flame,
  Download,
  Share,
  Camera,
  TrendingUp,
  Activity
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

  const { data: socialPosts } = useQuery({
    queryKey: ["/api/social-posts"],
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
      id: "first-steps",
      name: "Primeiros Passos", 
      icon: "🎯", 
      color: "#3b82f6",
      unlocked: goals && goals.length > 0
    },
    { 
      id: "streak-master",
      name: "Mestre da Sequência", 
      icon: "🔥", 
      color: "#f59e0b",
      unlocked: (user?.streak || 0) >= 7
    },
    { 
      id: "goal-crusher",
      name: "Destruidor de Metas", 
      icon: "🏆", 
      color: "#10b981",
      unlocked: completedGoals.length >= 5
    },
    { 
      id: "social-star",
      name: "Estrela Social", 
      icon: "📸", 
      color: "#8b5cf6",
      unlocked: socialPosts && Array.isArray(socialPosts) && socialPosts.length >= 3
    },
    { 
      id: "reflection-expert",
      name: "Expert em Reflexão", 
      icon: "📝", 
      color: "#ec4899",
      unlocked: false
    }
  ];

  const unlockedBadges = achievements.filter(a => a.unlocked);

  // Create masonry items from social posts
  const masonryItems = Array.isArray(socialPosts) ? socialPosts.slice(0, 12).map((post: any, index: number) => ({
    id: post.id,
    img: post.imageUrl || `https://picsum.photos/300/${200 + (index % 3) * 100}?random=${index}`,
    height: 200 + (index % 3) * 100,
    url: `/social#${post.id}`
  })) : [];

  // Create bento items for stats
  const statsBentoItems = [
    {
      id: "active-goals",
      title: activeGoals.length.toString(),
      subtitle: "Metas Ativas",
      description: "Objetivos em progresso",
      icon: <Target />,
      size: "small" as const,
      className: "bg-gradient-to-br from-blue-500/20 to-blue-600/20"
    },
    {
      id: "completed-goals",
      title: completedGoals.length.toString(),
      subtitle: "Metas Concluídas",
      description: "Conquistas alcançadas",
      icon: <Trophy />,
      size: "small" as const,
      className: "bg-gradient-to-br from-green-500/20 to-green-600/20"
    },
    {
      id: "streak",
      title: (user?.streak || 0).toString(),
      subtitle: "Dias Consecutivos",
      description: "Sua disciplina diária",
      icon: <Flame />,
      size: "small" as const,
      className: "bg-gradient-to-br from-orange-500/20 to-red-600/20"
    },
    {
      id: "progress",
      title: "Progresso",
      subtitle: "Evolução",
      description: "Crescimento constante em todas as áreas da vida",
      icon: <TrendingUp />,
      size: "medium" as const,
      className: "bg-gradient-to-br from-purple-500/20 to-pink-600/20"
    }
  ];

  return (
    <div className="min-h-screen">
      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 pb-24">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8 text-center"
        >
          <h1 className="text-4xl font-semibold text-white mb-2">Perfil</h1>
          <p className="text-white/70 text-lg">Sua jornada de crescimento pessoal</p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
          {/* Profile Card */}
          <div className="lg:col-span-1">
            <ProfileCard
              avatarUrl={`https://api.dicebear.com/7.x/initials/svg?seed=${user.name}`}
              name={user.name}
              title="Jornada de Crescimento"
              handle={user.email.split('@')[0]}
              status="Online"
              badges={unlockedBadges}
              className="mx-auto"
            />
          </div>

          {/* Stats Bento */}
          <div className="lg:col-span-2">
            <h2 className="text-xl font-semibold text-white/90 mb-4">Estatísticas</h2>
            <MagicBento
              items={statsBentoItems}
              enableStars={true}
              enableSpotlight={true}
              enableBorderGlow={true}
              clickEffect={true}
              glowColor="99, 102, 241"
            />
          </div>
        </div>

        {/* Photos Section */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-semibold text-white/90">Memórias Visuais</h2>
            <Button variant="outline" className="text-white border-white/20 hover:bg-white/10">
              <Camera className="h-4 w-4 mr-2" />
              Ver Todas
            </Button>
          </div>
          
          {masonryItems.length > 0 ? (
            <Masonry
              items={masonryItems}
              animateFrom="bottom"
              scaleOnHover={true}
              blurToFocus={true}
              colorShiftOnHover={true}
              className="max-h-96 overflow-hidden"
            />
          ) : (
            <Card className="bg-white/5 border-white/20">
              <CardContent className="p-12 text-center">
                <Camera className="h-16 w-16 text-white/50 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-white mb-2">
                  Suas memórias aparecerão aqui
                </h3>
                <p className="text-white/70">
                  Comece compartilhando fotos na aba Social para ver suas memórias em um belo layout.
                </p>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Actions */}
        <div className="text-center">
          <div className="flex justify-center space-x-4">
            <Button variant="outline" className="text-white border-white/20 hover:bg-white/10" data-testid="button-export-data">
              <Download className="h-4 w-4 mr-2" />
              Exportar Dados
            </Button>
            <Button variant="outline" className="text-white border-white/20 hover:bg-white/10" data-testid="button-share-progress">
              <Share className="h-4 w-4 mr-2" />
              Compartilhar Progresso
            </Button>
            <Button variant="outline" className="text-white border-white/20 hover:bg-white/10" data-testid="button-edit-profile">
              <Settings className="h-4 w-4 mr-2" />
              Editar Perfil
            </Button>
          </div>
        </div>
      </main>
    </div>
  );
}

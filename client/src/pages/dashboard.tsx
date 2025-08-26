import { useQuery } from "@tanstack/react-query";
import { MagicBento } from "@/components/ui/magic-bento";
import { GlassIcons } from "@/components/ui/glass-icons";
import WelcomeHeader from "@/components/dashboard/welcome-header";
import FloatingActionButton from "@/components/dashboard/floating-action-button";
import { User, LifeArea } from "@shared/schema";
import { 
  Target, 
  TrendingUp, 
  Calendar, 
  Brain, 
  BookOpen, 
  Activity,
  Zap,
  Users
} from "lucide-react";

export default function Dashboard() {
  const { data: user, isLoading: userLoading } = useQuery<User>({
    queryKey: ["/api/user"],
  });

  const { data: lifeAreas, isLoading: lifeAreasLoading } = useQuery<LifeArea[]>({
    queryKey: ["/api/life-areas"],
  });

  if (userLoading || lifeAreasLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-foreground mb-4">Bem-vindo ao Life</h1>
          <p className="text-muted-foreground">Configure seu perfil para começar.</p>
        </div>
      </div>
    );
  }

  const overallScore = lifeAreas && lifeAreas.length > 0 
    ? Math.round(lifeAreas.reduce((sum, area) => sum + (area.score || 0), 0) / lifeAreas.length)
    : 0;

  const bentoItems = [
    {
      id: "overall-progress",
      title: "Progresso Geral",
      subtitle: "Pontuação",
      description: `Você está com ${overallScore}% de progresso nas suas áreas de vida. Continue evoluindo!`,
      icon: <TrendingUp />,
      size: "large" as const,
      className: "bg-gradient-to-br from-blue-500/20 to-purple-600/20"
    },
    {
      id: "life-areas",
      title: "Áreas da Vida",
      subtitle: "Overview",
      description: `${lifeAreas?.length || 0} áreas configuradas. Equilibre sua vida de forma holística.`,
      icon: <Target />,
      size: "medium" as const,
      className: "bg-gradient-to-br from-green-500/20 to-emerald-600/20"
    },
    {
      id: "today-focus",
      title: "Foco de Hoje",
      subtitle: "Prioridades",
      description: "Mantenha o foco nas atividades mais importantes do seu dia.",
      icon: <Calendar />,
      size: "medium" as const,
      className: "bg-gradient-to-br from-orange-500/20 to-red-600/20"
    },
    {
      id: "insights",
      title: "Insights",
      subtitle: "Análises",
      description: "Descubra padrões e tendências em sua jornada de desenvolvimento.",
      icon: <Brain />,
      size: "medium" as const,
      className: "bg-gradient-to-br from-purple-500/20 to-pink-600/20"
    },
    {
      id: "journal",
      title: "Diário",
      subtitle: "Reflexões",
      description: "Registre seus pensamentos e reflexões diárias.",
      icon: <BookOpen />,
      size: "medium" as const,
      className: "bg-gradient-to-br from-cyan-500/20 to-blue-600/20"
    },
    {
      id: "activity",
      title: "Atividade Recente",
      subtitle: "Histórico",
      description: "Acompanhe suas últimas ações e conquistas.",
      icon: <Activity />,
      size: "medium" as const,
      className: "bg-gradient-to-br from-yellow-500/20 to-orange-600/20"
    }
  ];

  const quickActionIcons = [
    {
      icon: <Target />,
      color: "#3b82f6",
      label: "Meta"
    },
    {
      icon: <BookOpen />,
      color: "#10b981",
      label: "Diário"
    },
    {
      icon: <Brain />,
      color: "#8b5cf6",
      label: "Insight"
    },
    {
      icon: <Zap />,
      color: "#f59e0b",
      label: "Ação"
    },
    {
      icon: <Users />,
      color: "#ef4444",
      label: "Social"
    }
  ];

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 pb-24">
      <WelcomeHeader user={user} />
      
      {/* Quick Actions */}
      <div className="mb-8">
        <h2 className="text-lg font-semibold text-white/90 mb-4">Ações Rápidas</h2>
        <GlassIcons items={quickActionIcons} className="justify-center" />
      </div>

      {/* Magic Bento Grid */}
      <MagicBento 
        items={bentoItems}
        enableStars={true}
        enableSpotlight={true}
        enableBorderGlow={true}
        clickEffect={true}
        enableMagnetism={true}
        glowColor="99, 102, 241"
        className="mb-8"
      />

      <FloatingActionButton />
    </main>
  );
}
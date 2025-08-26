import { useQuery } from "@tanstack/react-query";
import WelcomeHeader from "@/components/dashboard/welcome-header";
import QuickActions from "@/components/dashboard/quick-actions";
import LifeAreasOverview from "@/components/dashboard/life-areas-overview";
import OverallProgress from "@/components/dashboard/overall-progress";
import TodaysFocus from "@/components/dashboard/todays-focus";
import RecentActivity from "@/components/dashboard/recent-activity";
import InsightsSection from "@/components/dashboard/insights-section";
import JournalSection from "@/components/dashboard/journal-section";
import FloatingActionButton from "@/components/dashboard/floating-action-button";
import IntegrationDashboard from "@/components/dashboard/integration-dashboard"; // Assuming this component exists
import { User, LifeArea } from "@shared/schema";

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
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500"></div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-slate-800 mb-4">Welcome to Life</h1>
          <p className="text-slate-600">Please set up your profile to get started.</p>
        </div>
      </div>
    );
  }

  const overallScore = lifeAreas && lifeAreas.length > 0 
    ? Math.round(lifeAreas.reduce((sum, area) => sum + area.score, 0) / lifeAreas.length)
    : 0;

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 pb-24">
      <WelcomeHeader user={user} />
      <QuickActions />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
        <div className="lg:col-span-2">
          <LifeAreasOverview lifeAreas={lifeAreas || []} />
        </div>
        <div className="space-y-6">
          <OverallProgress score={overallScore} />
          <TodaysFocus />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
        <RecentActivity />
        <InsightsSection />
      </div>

      <JournalSection />
      
      {/* Integrations */}
      <div className="mb-8">
        <IntegrationDashboard />
      </div>

      <FloatingActionButton />
    </main>
  );
}
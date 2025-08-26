import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Check, Star, Heart } from "lucide-react";
import { ProgressEntry } from "@shared/schema";
import { useLocation } from "wouter";

export default function RecentActivity() {
  const [, setLocation] = useLocation();
  
  const { data: progressEntries, isLoading } = useQuery<ProgressEntry[]>({
    queryKey: ["/api/progress"],
  });

  const getIcon = (type: string) => {
    switch (type) {
      case "milestone":
        return <Star className="h-4 w-4 text-blue-600" />;
      case "achievement":
        return <Check className="h-4 w-4 text-green-600" />;
      default:
        return <Heart className="h-4 w-4 text-purple-600" />;
    }
  };

  const getBackgroundColor = (type: string) => {
    switch (type) {
      case "milestone":
        return "bg-blue-100 dark:bg-blue-950";
      case "achievement":
        return "bg-green-100 dark:bg-green-950";
      default:
        return "bg-purple-100 dark:bg-purple-950";
    }
  };

  const formatTimeAgo = (date: Date) => {
    const now = new Date();
    const diffInHours = Math.floor((now.getTime() - new Date(date).getTime()) / (1000 * 60 * 60));
    
    if (diffInHours < 1) return "Just now";
    if (diffInHours === 1) return "1 hour ago";
    if (diffInHours < 24) return `${diffInHours} hours ago`;
    if (diffInHours < 48) return "Yesterday";
    return `${Math.floor(diffInHours / 24)} days ago`;
  };

  // Dados reais do usuário
  const recentEntries = progressEntries?.slice(0, 3) || [];

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="h-4 bg-slate-200 rounded w-32 animate-pulse"></CardTitle>
            <div className="h-4 bg-slate-200 rounded w-16 animate-pulse"></div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="flex items-center space-x-4 animate-pulse">
                <div className="w-10 h-10 bg-slate-200 rounded-full"></div>
                <div className="flex-1">
                  <div className="h-4 bg-slate-200 rounded w-3/4 mb-2"></div>
                  <div className="h-3 bg-slate-200 rounded w-1/2"></div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg font-semibold text-foreground">Progresso Recente</CardTitle>
          <Button 
            variant="ghost" 
            size="sm"
            onClick={() => setLocation("/profile")}
            className="text-blue-600 hover:text-blue-700 text-sm font-medium"
            data-testid="button-view-all-progress"
          >
            View All
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {recentEntries.length === 0 ? (
            <div className="text-center py-8">
              <div className="w-12 h-12 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-3">
                <Check className="h-6 w-6 text-slate-400" />
              </div>
              <p className="text-muted-foreground text-sm">Nenhuma atividade recente</p>
              <p className="text-muted-foreground text-xs mt-1">Suas atualizações de progresso aparecerão aqui</p>
            </div>
          ) : (
            recentEntries.map((entry) => (
              <div key={entry.id} className="flex items-center space-x-4" data-testid={`progress-entry-${entry.id}`}>
                <div className={`w-10 h-10 ${getBackgroundColor(entry.type)} rounded-full flex items-center justify-center`}>
                  {getIcon(entry.type)}
                </div>
                <div className="flex-1">
                  <p className="font-medium text-foreground" data-testid={`text-progress-title-${entry.id}`}>
                    {entry.title}
                  </p>
                  <p className="text-sm text-muted-foreground" data-testid={`text-progress-description-${entry.id}`}>
                    {entry.description || `${entry.type} • ${formatTimeAgo(entry.createdAt)}`}
                  </p>
                </div>
              </div>
            ))
          )}
        </div>
      </CardContent>
    </Card>
  );
}

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Lightbulb, TrendingUp, Share, RefreshCw } from "lucide-react";
import { Insight } from "@shared/schema";
import { apiRequest } from "@/lib/queryClient";
import { useLocation } from "wouter";

export default function InsightsSection() {
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();

  const { data: insights, isLoading } = useQuery<Insight[]>({
    queryKey: ["/api/insights"],
  });

  const shareInsightMutation = useMutation({
    mutationFn: async (insightId: string) => {
      const insight = insights?.find(i => i.id === insightId);
      if (insight) {
        navigator.clipboard.writeText(`💡 ${insight.title}\n\n${insight.content}\n\n#PersonalGrowth #LifeApp`);
        return { success: true };
      }
      throw new Error("Insight not found");
    },
  });

  const getIcon = (icon: string) => {
    switch (icon) {
      case "lightbulb":
        return <Lightbulb className="h-4 w-4 text-white" />;
      case "chart-line":
        return <TrendingUp className="h-4 w-4 text-white" />;
      case "trending-up":
        return <TrendingUp className="h-4 w-4 text-white" />;
      default:
        return <Lightbulb className="h-4 w-4 text-white" />;
    }
  };

  const getColorClasses = (color: string) => {
    switch (color) {
      case "blue":
        return "from-blue-50 to-purple-50 border-blue-100 bg-blue-500";
      case "success":
        return "from-green-50 to-blue-50 border-green-100 bg-success-500";
      case "purple":
        return "from-purple-50 to-pink-50 border-purple-100 bg-purple-500";
      default:
        return "from-slate-50 to-gray-50 border-slate-100 bg-slate-500";
    }
  };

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
          <div className="space-y-6 animate-pulse">
            <div className="bg-slate-200 rounded-lg p-4 h-24"></div>
            <div className="bg-slate-200 rounded-lg p-4 h-24"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  const recentInsights = insights?.slice(0, 2) || [];

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg font-semibold text-slate-800">Personal Insights</CardTitle>
          <Button 
            variant="ghost" 
            size="sm"
            onClick={() => setLocation("/insights")}
            className="text-primary-600 hover:text-primary-700 text-sm font-medium"
            data-testid="button-refresh-insights"
          >
            Refresh
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-6">
          {recentInsights.length === 0 ? (
            <div className="text-center py-8">
              <div className="w-12 h-12 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-3">
                <Lightbulb className="h-6 w-6 text-slate-400" />
              </div>
              <p className="text-slate-600 text-sm mb-3">No insights yet</p>
              <Button 
                onClick={() => setLocation("/insights")}
                size="sm"
                className="bg-gradient-to-r from-primary-500 to-purple-500"
                data-testid="button-generate-insights"
              >
                Generate Insights
              </Button>
            </div>
          ) : (
            <>
              {recentInsights.map((insight) => {
                const colorClasses = getColorClasses(insight.color);
                return (
                  <div 
                    key={insight.id} 
                    className={`bg-gradient-to-r ${colorClasses.split(' ')[0]} ${colorClasses.split(' ')[1]} rounded-lg p-4 border ${colorClasses.split(' ')[2]}`}
                  >
                    <div className="flex items-start space-x-3">
                      <div className={`w-8 h-8 ${colorClasses.split(' ')[3]} rounded-full flex items-center justify-center flex-shrink-0 mt-1`}>
                        {getIcon(insight.icon)}
                      </div>
                      <div className="flex-1">
                        <h4 className="font-medium text-slate-800 mb-2" data-testid={`text-insight-title-${insight.id}`}>
                          {insight.title}
                        </h4>
                        <p className="text-sm text-slate-600" data-testid={`text-insight-content-${insight.id}`}>
                          {insight.content}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}
              <Button 
                onClick={() => setLocation("/insights")}
                className="w-full bg-gradient-to-r from-primary-500 to-purple-500 hover:from-primary-600 hover:to-purple-600 text-white"
                data-testid="button-share-insight"
              >
                <Share className="h-4 w-4 mr-2" />
                View All Insights
              </Button>
            </>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

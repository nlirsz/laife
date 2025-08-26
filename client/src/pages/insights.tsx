import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Lightbulb, TrendingUp, Share, RefreshCw, Sparkles } from "lucide-react";
import { Insight } from "@shared/schema";
import { apiRequest } from "@/lib/queryClient";

export default function Insights() {
  const queryClient = useQueryClient();

  const { data: insights, isLoading } = useQuery<Insight[]>({
    queryKey: ["/api/insights"],
  });

  const generateInsightMutation = useMutation({
    mutationFn: async () => {
      // In a real app, this would call an AI service like Gemini
      const mockInsights = [
        {
          title: "Productivity Peak Detected",
          content: "Your most productive hours are between 9 AM and 11 AM. Consider scheduling your most important tasks during this time window.",
          type: "pattern",
          icon: "clock",
          color: "blue",
        },
        {
          title: "Health Momentum Building",
          content: "You've maintained a consistent exercise routine for 2 weeks. This is a great foundation - consider adding a new activity to maintain engagement.",
          type: "growth",
          icon: "trending-up",
          color: "success",
        },
        {
          title: "Social Connection Opportunity",
          content: "Your relationship score is high, but you haven't scheduled quality time with friends recently. Consider planning a social activity this week.",
          type: "recommendation",
          icon: "users",
          color: "purple",
        },
      ];

      const randomInsight = mockInsights[Math.floor(Math.random() * mockInsights.length)];
      const res = await apiRequest("POST", "/api/insights", randomInsight);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/insights"] });
    },
  });

  const shareInsightMutation = useMutation({
    mutationFn: async (insightId: string) => {
      // In a real app, this would generate shareable content
      const insight = insights?.find(i => i.id === insightId);
      if (insight) {
        // Mock sharing functionality
        navigator.clipboard.writeText(`💡 Personal Insight: ${insight.title}\n\n${insight.content}\n\n#PersonalGrowth #LifeApp`);
        return { success: true };
      }
      throw new Error("Insight not found");
    },
  });

  const getIconForInsight = (icon: string) => {
    switch (icon) {
      case "lightbulb":
        return <Lightbulb className="h-5 w-5" />;
      case "chart-line":
        return <TrendingUp className="h-5 w-5" />;
      case "trending-up":
        return <TrendingUp className="h-5 w-5" />;
      default:
        return <Sparkles className="h-5 w-5" />;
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
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500"></div>
      </div>
    );
  }

  return (
    <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 pb-24">
      <div className="mb-8">
        <div className="flex justify-between items-center mb-6">
          <div className="flex items-center space-x-3">
            <Lightbulb className="h-8 w-8 text-primary-500" />
            <div>
              <h1 className="text-3xl font-bold text-slate-800">Personal Insights</h1>
              <p className="text-slate-600 mt-1">AI-powered insights about your life patterns</p>
            </div>
          </div>
          <Button 
            onClick={() => generateInsightMutation.mutate()}
            disabled={generateInsightMutation.isPending}
            className="bg-gradient-to-r from-primary-500 to-purple-500 hover:from-primary-600 hover:to-purple-600"
            data-testid="button-generate-insight"
          >
            <RefreshCw className={`h-4 w-4 mr-2 ${generateInsightMutation.isPending ? 'animate-spin' : ''}`} />
            {generateInsightMutation.isPending ? "Generating..." : "Generate New Insight"}
          </Button>
        </div>

        {/* Insights Overview */}
        <Card className="mb-8 bg-gradient-to-r from-primary-500 to-purple-600 text-white">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold mb-2">Weekly Insights Summary</h3>
                <p className="text-primary-100">
                  Discover patterns in your behavior and get personalized recommendations for growth.
                </p>
              </div>
              <div className="text-right">
                <div className="text-2xl font-bold">{insights?.length || 0}</div>
                <div className="text-sm text-primary-100">Total Insights</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Insights List */}
      <div className="space-y-6">
        {!insights || insights.length === 0 ? (
          <Card>
            <CardContent className="p-8 text-center">
              <Lightbulb className="h-12 w-12 text-slate-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-slate-800 mb-2">No Insights Yet</h3>
              <p className="text-slate-600 mb-4">
                Generate your first insight to discover patterns in your life and get personalized recommendations.
              </p>
              <Button 
                onClick={() => generateInsightMutation.mutate()}
                disabled={generateInsightMutation.isPending}
                className="bg-gradient-to-r from-primary-500 to-purple-500"
                data-testid="button-generate-first-insight"
              >
                <Sparkles className="h-4 w-4 mr-2" />
                Generate Your First Insight
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {insights.map((insight) => {
              const colorClasses = getColorClasses(insight.color);
              return (
                <Card key={insight.id} className={`bg-gradient-to-r ${colorClasses.split(' ')[0]} ${colorClasses.split(' ')[1]} border ${colorClasses.split(' ')[2]}`}>
                  <CardContent className="p-6">
                    <div className="flex items-start space-x-4">
                      <div className={`w-10 h-10 ${colorClasses.split(' ')[3]} rounded-full flex items-center justify-center flex-shrink-0 text-white`}>
                        {getIconForInsight(insight.icon)}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-start justify-between mb-2">
                          <h3 className="font-semibold text-slate-800" data-testid={`text-insight-title-${insight.id}`}>
                            {insight.title}
                          </h3>
                          <div className="flex items-center space-x-2">
                            <Badge variant="secondary" className="text-xs">
                              {insight.type}
                            </Badge>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => shareInsightMutation.mutate(insight.id)}
                              disabled={shareInsightMutation.isPending}
                              data-testid={`button-share-insight-${insight.id}`}
                            >
                              <Share className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                        <p className="text-slate-700 text-sm leading-relaxed" data-testid={`text-insight-content-${insight.id}`}>
                          {insight.content}
                        </p>
                        <div className="mt-3 text-xs text-slate-500">
                          Generated {new Date(insight.createdAt).toLocaleDateString()}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </main>
  );
}

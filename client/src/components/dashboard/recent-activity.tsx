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
        return <Star className="h-4 w-4 text-primary-600" />;
      case "achievement":
        return <Check className="h-4 w-4 text-success-600" />;
      default:
        return <Heart className="h-4 w-4 text-purple-600" />;
    }
  };

  const getBackgroundColor = (type: string) => {
    switch (type) {
      case "milestone":
        return "bg-primary-100";
      case "achievement":
        return "bg-success-100";
      default:
        return "bg-purple-100";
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

  // Mock recent progress for demonstration
  const mockProgressEntries = [
    {
      id: "1",
      title: "Completed daily meditation",
      description: "Personal Growth • 2 hours ago",
      type: "achievement",
      createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000)
    },
    {
      id: "2", 
      title: "Reached weekly fitness goal",
      description: "Health • 5 hours ago",
      type: "milestone",
      createdAt: new Date(Date.now() - 5 * 60 * 60 * 1000)
    },
    {
      id: "3",
      title: "Had meaningful conversation with partner",
      description: "Relationships • Yesterday",
      type: "progress",
      createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000)
    }
  ];

  const recentEntries = progressEntries?.slice(0, 3) || mockProgressEntries;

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
          <CardTitle className="text-lg font-semibold text-slate-800">Recent Progress</CardTitle>
          <Button 
            variant="ghost" 
            size="sm"
            onClick={() => setLocation("/profile")}
            className="text-primary-600 hover:text-primary-700 text-sm font-medium"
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
              <p className="text-slate-600 text-sm">No recent activity</p>
              <p className="text-slate-500 text-xs mt-1">Your progress updates will appear here</p>
            </div>
          ) : (
            recentEntries.map((entry) => (
              <div key={entry.id} className="flex items-center space-x-4" data-testid={`progress-entry-${entry.id}`}>
                <div className={`w-10 h-10 ${getBackgroundColor(entry.type)} rounded-full flex items-center justify-center`}>
                  {getIcon(entry.type)}
                </div>
                <div className="flex-1">
                  <p className="font-medium text-slate-800" data-testid={`text-progress-title-${entry.id}`}>
                    {entry.title}
                  </p>
                  <p className="text-sm text-slate-500" data-testid={`text-progress-description-${entry.id}`}>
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

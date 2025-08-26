import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useLocation } from "wouter";

interface OverallProgressProps {
  score: number;
}

export default function OverallProgress({ score }: OverallProgressProps) {
  const [, setLocation] = useLocation();
  
  // Calculate stroke-dashoffset for the progress ring
  const circumference = 2 * Math.PI * 56; // radius is 56
  const strokeDashoffset = circumference - (score / 100) * circumference;

  const getScoreMessage = (score: number) => {
    if (score >= 80) return "You're doing great! Keep up the excellent work.";
    if (score >= 60) return "Good progress! Focus on areas that need attention.";
    if (score >= 40) return "You're on the right track. Keep building momentum.";
    return "Every journey starts with a single step. You've got this!";
  };

  return (
    <Card>
      <CardContent className="p-6">
        <h3 className="text-lg font-semibold text-slate-800 mb-4">Overall Life Balance</h3>
        <div className="flex items-center justify-center mb-4">
          <div className="relative w-32 h-32">
            <svg className="w-32 h-32 transform -rotate-90">
              <circle 
                cx="64" 
                cy="64" 
                r="56" 
                stroke="currentColor" 
                strokeWidth="4" 
                fill="none" 
                className="text-slate-200"
              />
              <circle 
                cx="64" 
                cy="64" 
                r="56" 
                stroke="url(#gradient)" 
                strokeWidth="4" 
                fill="none" 
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                strokeLinecap="round" 
                className="transition-all duration-1000"
              />
              <defs>
                <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="hsl(203.8863, 88.2845%, 53.1373%)" />
                  <stop offset="100%" stopColor="hsl(262.1, 83.3%, 57.8%)" />
                </linearGradient>
              </defs>
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="text-center">
                <div className="text-2xl font-bold text-slate-800" data-testid="text-overall-score">
                  {score}%
                </div>
                <div className="text-xs text-slate-500">Life Balance</div>
              </div>
            </div>
          </div>
        </div>
        <p className="text-center text-sm text-slate-600 mb-4" data-testid="text-score-message">
          {getScoreMessage(score)}
        </p>
        <Button 
          onClick={() => setLocation("/insights")}
          className="w-full bg-gradient-to-r from-primary-500 to-purple-500 hover:from-primary-600 hover:to-purple-600 text-white"
          data-testid="button-view-analysis"
        >
          View Detailed Analysis
        </Button>
      </CardContent>
    </Card>
  );
}

import { Button } from "@/components/ui/button";
import { PenTool, Plus, TrendingUp } from "lucide-react";
import { useLocation } from "wouter";

export default function QuickActions() {
  const [, setLocation] = useLocation();

  return (
    <div className="mb-8">
      <div className="flex flex-wrap gap-3">
        <Button 
          onClick={() => setLocation("/journal")}
          className="flex items-center space-x-2 bg-white hover:bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 transition-all duration-200 hover:shadow-md hover:scale-105 text-slate-700"
          variant="outline"
          data-testid="button-quick-journal"
        >
          <PenTool className="h-4 w-4 text-primary-500" />
          <span className="font-medium">Quick Journal</span>
        </Button>
        <Button 
          onClick={() => setLocation("/goals")}
          className="flex items-center space-x-2 bg-white hover:bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 transition-all duration-200 hover:shadow-md hover:scale-105 text-slate-700"
          variant="outline"
          data-testid="button-new-goal"
        >
          <Plus className="h-4 w-4 text-success-500" />
          <span className="font-medium">New Goal</span>
        </Button>
        <Button 
          className="flex items-center space-x-2 bg-white hover:bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 transition-all duration-200 hover:shadow-md hover:scale-105 text-slate-700"
          variant="outline"
          data-testid="button-log-progress"
        >
          <TrendingUp className="h-4 w-4 text-purple-500" />
          <span className="font-medium">Log Progress</span>
        </Button>
      </div>
    </div>
  );
}

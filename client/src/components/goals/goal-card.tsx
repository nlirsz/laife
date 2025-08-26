import { Goal, LifeArea } from "@shared/schema";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { CheckCircle, Calendar, Target, Edit } from "lucide-react";
import { format } from "date-fns";

interface GoalCardProps {
  goal: Goal;
  lifeAreas: LifeArea[];
  onUpdate: (updates: Partial<Goal>) => void;
}

export default function GoalCard({ goal, lifeAreas, onUpdate }: GoalCardProps) {
  const lifeArea = lifeAreas.find(area => area.id === goal.lifeAreaId);
  
  const progressPercentage = goal.targetValue && goal.currentValue 
    ? Math.min((goal.currentValue / goal.targetValue) * 100, 100)
    : 0;

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'bg-success-100 text-success-800 border-success-200';
      case 'active':
        return 'bg-primary-100 text-primary-800 border-primary-200';
      case 'paused':
        return 'bg-orange-100 text-orange-800 border-orange-200';
      default:
        return 'bg-slate-100 text-slate-800 border-slate-200';
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'intention':
        return 'bg-purple-100 text-purple-800 border-purple-200';
      case 'goal':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      default:
        return 'bg-slate-100 text-slate-800 border-slate-200';
    }
  };

  const handleMarkComplete = () => {
    onUpdate({ status: 'completed' });
  };

  return (
    <Card className="hover:shadow-md transition-all duration-200" data-testid={`card-goal-${goal.id}`}>
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <CardTitle className="text-lg mb-2" data-testid={`text-goal-title-${goal.id}`}>
              {goal.title}
            </CardTitle>
            <div className="flex flex-wrap gap-2">
              <Badge variant="outline" className={getStatusColor(goal.status)}>
                {goal.status}
              </Badge>
              <Badge variant="outline" className={getTypeColor(goal.type)}>
                {goal.type}
              </Badge>
              {lifeArea && (
                <Badge variant="outline" className="bg-slate-50 text-slate-600">
                  {lifeArea.name}
                </Badge>
              )}
            </div>
          </div>
          <Button variant="ghost" size="sm" data-testid={`button-edit-goal-${goal.id}`}>
            <Edit className="h-4 w-4" />
          </Button>
        </div>
      </CardHeader>
      
      <CardContent>
        {goal.description && (
          <p className="text-sm text-slate-600 mb-4" data-testid={`text-goal-description-${goal.id}`}>
            {goal.description}
          </p>
        )}

        {goal.targetValue && (
          <div className="mb-4">
            <div className="flex justify-between items-center mb-2">
              <span className="text-sm font-medium text-slate-700">Progress</span>
              <span className="text-sm text-slate-600" data-testid={`text-goal-progress-${goal.id}`}>
                {goal.currentValue || 0} / {goal.targetValue} {goal.unit || ''}
              </span>
            </div>
            <Progress value={progressPercentage} className="h-2" />
          </div>
        )}

        {goal.dueDate && (
          <div className="flex items-center space-x-2 text-sm text-slate-600 mb-4">
            <Calendar className="h-4 w-4" />
            <span data-testid={`text-goal-due-date-${goal.id}`}>
              Due {format(new Date(goal.dueDate), 'MMM d, yyyy')}
            </span>
          </div>
        )}

        <div className="flex items-center justify-between pt-4 border-t border-slate-100">
          <span className="text-xs text-slate-500">
            Created {format(new Date(goal.createdAt), 'MMM d, yyyy')}
          </span>
          
          {goal.status === 'active' && (
            <Button 
              onClick={handleMarkComplete}
              size="sm"
              className="bg-success-500 hover:bg-success-600 text-white"
              data-testid={`button-complete-goal-${goal.id}`}
            >
              <CheckCircle className="h-4 w-4 mr-1" />
              Complete
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

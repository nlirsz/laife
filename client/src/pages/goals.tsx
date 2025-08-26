import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Plus, Target, Calendar, TrendingUp } from "lucide-react";
import { Goal, LifeArea } from "@shared/schema";
import { apiRequest } from "@/lib/queryClient";
import GoalCard from "@/components/goals/goal-card";
import GoalForm from "@/components/goals/goal-form";
import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

export default function Goals() {
  const [isFormOpen, setIsFormOpen] = useState(false);
  const queryClient = useQueryClient();

  const { data: goals, isLoading: goalsLoading } = useQuery<Goal[]>({
    queryKey: ["/api/goals"],
  });

  const { data: lifeAreas } = useQuery<LifeArea[]>({
    queryKey: ["/api/life-areas"],
  });

  const createGoalMutation = useMutation({
    mutationFn: async (goalData: any) => {
      const res = await apiRequest("POST", "/api/goals", goalData);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/goals"] });
      setIsFormOpen(false);
    },
  });

  const updateGoalMutation = useMutation({
    mutationFn: async ({ id, updates }: { id: string; updates: Partial<Goal> }) => {
      const res = await apiRequest("PATCH", `/api/goals/${id}`, updates);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/goals"] });
    },
  });

  if (goalsLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500"></div>
      </div>
    );
  }

  const activeGoals = goals?.filter(goal => goal.status === 'active') || [];
  const completedGoals = goals?.filter(goal => goal.status === 'completed') || [];
  const intentions = goals?.filter(goal => goal.type === 'intention') || [];
  const longTermGoals = goals?.filter(goal => goal.type === 'goal') || [];

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 pb-24">
      <div className="mb-8">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-3xl font-bold text-slate-800">Goals & Intentions</h1>
            <p className="text-slate-600 mt-2">Track your progress and achieve your dreams</p>
          </div>
          <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
            <DialogTrigger asChild>
              <Button data-testid="button-new-goal" className="bg-gradient-to-r from-primary-500 to-purple-500 hover:from-primary-600 hover:to-purple-600">
                <Plus className="h-4 w-4 mr-2" />
                New Goal
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Create New Goal</DialogTitle>
              </DialogHeader>
              <GoalForm 
                lifeAreas={lifeAreas || []}
                onSubmit={(data) => createGoalMutation.mutate(data)}
                isLoading={createGoalMutation.isPending}
              />
            </DialogContent>
          </Dialog>
        </div>

        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center space-x-2">
                <Target className="h-8 w-8 text-primary-500" />
                <div>
                  <p className="text-2xl font-bold text-slate-800">{activeGoals.length}</p>
                  <p className="text-sm text-slate-600">Active Goals</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center space-x-2">
                <TrendingUp className="h-8 w-8 text-success-500" />
                <div>
                  <p className="text-2xl font-bold text-slate-800">{completedGoals.length}</p>
                  <p className="text-sm text-slate-600">Completed</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center space-x-2">
                <Calendar className="h-8 w-8 text-orange-500" />
                <div>
                  <p className="text-2xl font-bold text-slate-800">{intentions.length}</p>
                  <p className="text-sm text-slate-600">Weekly Intentions</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center space-x-2">
                <Target className="h-8 w-8 text-purple-500" />
                <div>
                  <p className="text-2xl font-bold text-slate-800">{longTermGoals.length}</p>
                  <p className="text-sm text-slate-600">Long-term Goals</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Goals Grid */}
      <div className="space-y-8">
        {/* Active Goals */}
        <section>
          <h2 className="text-xl font-semibold text-slate-800 mb-4">Active Goals</h2>
          {activeGoals.length === 0 ? (
            <Card>
              <CardContent className="p-8 text-center">
                <Target className="h-12 w-12 text-slate-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-slate-800 mb-2">No Active Goals</h3>
                <p className="text-slate-600 mb-4">Start your journey by creating your first goal</p>
                <Button 
                  onClick={() => setIsFormOpen(true)}
                  data-testid="button-create-first-goal"
                  className="bg-gradient-to-r from-primary-500 to-purple-500"
                >
                  Create Your First Goal
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {activeGoals.map((goal) => (
                <GoalCard 
                  key={goal.id} 
                  goal={goal} 
                  lifeAreas={lifeAreas || []}
                  onUpdate={(updates) => updateGoalMutation.mutate({ id: goal.id, updates })}
                />
              ))}
            </div>
          )}
        </section>

        {/* Completed Goals */}
        {completedGoals.length > 0 && (
          <section>
            <h2 className="text-xl font-semibold text-slate-800 mb-4">Recently Completed</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {completedGoals.slice(0, 6).map((goal) => (
                <GoalCard 
                  key={goal.id} 
                  goal={goal} 
                  lifeAreas={lifeAreas || []}
                  onUpdate={(updates) => updateGoalMutation.mutate({ id: goal.id, updates })}
                />
              ))}
            </div>
          </section>
        )}
      </div>
    </main>
  );
}

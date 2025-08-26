import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Plus } from "lucide-react";
import { TodayTask } from "@shared/schema";
import { apiRequest } from "@/lib/queryClient";
import { useState } from "react";

export default function TodaysFocus() {
  const [newTaskTitle, setNewTaskTitle] = useState("");
  const [isAddingTask, setIsAddingTask] = useState(false);
  const queryClient = useQueryClient();

  const { data: tasks, isLoading } = useQuery<TodayTask[]>({
    queryKey: ["/api/today-tasks"],
  });

  const updateTaskMutation = useMutation({
    mutationFn: async ({ id, completed }: { id: string; completed: boolean }) => {
      const res = await apiRequest("PATCH", `/api/today-tasks/${id}`, { completed });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/today-tasks"] });
    },
  });

  const createTaskMutation = useMutation({
    mutationFn: async (title: string) => {
      const res = await apiRequest("POST", "/api/today-tasks", { title });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/today-tasks"] });
      setNewTaskTitle("");
      setIsAddingTask(false);
    },
  });

  const handleTaskToggle = (task: TodayTask) => {
    updateTaskMutation.mutate({ id: task.id, completed: !task.completed });
  };

  const handleAddTask = () => {
    if (newTaskTitle.trim()) {
      createTaskMutation.mutate(newTaskTitle.trim());
    }
  };

  if (isLoading) {
    return (
      <Card className="bg-gradient-to-br from-success-50 to-primary-50 border-success-200">
        <CardContent className="p-6">
          <div className="animate-pulse">
            <div className="h-4 bg-slate-200 rounded w-1/2 mb-4"></div>
            <div className="space-y-3">
              <div className="h-12 bg-slate-200 rounded"></div>
              <div className="h-12 bg-slate-200 rounded"></div>
              <div className="h-12 bg-slate-200 rounded"></div>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="bg-gradient-to-br from-success-50 to-primary-50 border-success-200">
      <CardContent className="p-6">
        <h3 className="text-lg font-semibold text-slate-800 mb-4">Today's Focus</h3>
        <div className="space-y-3">
          {tasks?.map((task) => (
            <div 
              key={task.id} 
              className="flex items-center space-x-3 p-3 bg-white/60 rounded-lg transition-all duration-200 hover:bg-white/80"
            >
              <Checkbox
                checked={task.completed}
                onCheckedChange={() => handleTaskToggle(task)}
                className="data-[state=checked]:bg-success-600 data-[state=checked]:border-success-600"
                data-testid={`checkbox-task-${task.id}`}
              />
              <span 
                className={`text-sm flex-1 ${task.completed ? 'line-through text-slate-500' : 'text-slate-700'}`}
                data-testid={`text-task-${task.id}`}
              >
                {task.title}
              </span>
            </div>
          ))}
          
          {isAddingTask ? (
            <div className="flex items-center space-x-2 p-3 bg-white/60 rounded-lg">
              <Input
                value={newTaskTitle}
                onChange={(e) => setNewTaskTitle(e.target.value)}
                placeholder="What do you want to focus on today?"
                className="text-sm border-none bg-transparent"
                onKeyPress={(e) => e.key === 'Enter' && handleAddTask()}
                autoFocus
                data-testid="input-new-task"
              />
              <Button 
                size="sm" 
                onClick={handleAddTask}
                disabled={!newTaskTitle.trim() || createTaskMutation.isPending}
                data-testid="button-save-task"
              >
                Save
              </Button>
              <Button 
                size="sm" 
                variant="ghost" 
                onClick={() => {
                  setIsAddingTask(false);
                  setNewTaskTitle("");
                }}
                data-testid="button-cancel-task"
              >
                Cancel
              </Button>
            </div>
          ) : (
            <Button 
              onClick={() => setIsAddingTask(true)}
              className="w-full bg-white/80 hover:bg-white text-slate-700 border border-slate-200 transition-all duration-200"
              variant="outline"
              data-testid="button-add-task"
            >
              <Plus className="h-4 w-4 mr-2" />
              Add Task
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

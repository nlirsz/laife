import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Calendar, Smile, Camera, Save } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { useLocation } from "wouter";

export default function JournalSection() {
  const [content, setContent] = useState("");
  const [selectedMood, setSelectedMood] = useState<string | null>(null);
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();

  const saveEntryMutation = useMutation({
    mutationFn: async (entryData: { content: string; mood?: string }) => {
      const res = await apiRequest("POST", "/api/journal", entryData);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/journal"] });
      setContent("");
      setSelectedMood(null);
    },
  });

  const handleSaveEntry = () => {
    if (content.trim()) {
      saveEntryMutation.mutate({
        content: content.trim(),
        mood: selectedMood || undefined,
      });
    }
  };

  const currentDate = new Date().toLocaleDateString('en-US', { 
    weekday: 'long', 
    month: 'long', 
    day: 'numeric' 
  });

  return (
    <Card className="mb-8">
      <CardContent className="p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold text-slate-800">Daily Reflection</h3>
          <Button 
            variant="ghost" 
            size="sm"
            onClick={() => setLocation("/journal")}
            className="text-primary-600 hover:text-primary-700 text-sm font-medium"
            data-testid="button-open-journal"
          >
            Open Journal
          </Button>
        </div>
        
        <div className="bg-slate-50 rounded-lg p-4 mb-4">
          <div className="flex items-center space-x-2 mb-3">
            <Calendar className="h-4 w-4 text-slate-400" />
            <span className="text-sm text-slate-600" data-testid="text-current-date">
              {currentDate}
            </span>
          </div>
          <Textarea
            placeholder="How are you feeling today? What are you grateful for? What did you learn?"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            className="w-full bg-transparent border-none resize-none focus:outline-none text-slate-700 placeholder-slate-400 h-20"
            data-testid="input-journal-content"
          />
        </div>
        
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <Button 
              variant="ghost" 
              size="sm"
              className="flex items-center space-x-2 text-slate-600 hover:text-primary-600 transition-colors duration-200"
              data-testid="button-add-mood"
            >
              <Smile className="h-4 w-4" />
              <span className="text-sm">Mood</span>
            </Button>
            <Button 
              variant="ghost" 
              size="sm"
              className="flex items-center space-x-2 text-slate-600 hover:text-primary-600 transition-colors duration-200"
              data-testid="button-add-photo"
            >
              <Camera className="h-4 w-4" />
              <span className="text-sm">Photo</span>
            </Button>
          </div>
          <Button 
            onClick={handleSaveEntry}
            disabled={!content.trim() || saveEntryMutation.isPending}
            className="bg-primary-500 hover:bg-primary-600 text-white"
            data-testid="button-save-journal"
          >
            <Save className="h-4 w-4 mr-2" />
            {saveEntryMutation.isPending ? "Saving..." : "Save Entry"}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

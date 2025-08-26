import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { PenTool, Calendar, Heart, Smile, Camera, Save } from "lucide-react";
import { JournalEntry } from "@shared/schema";
import { apiRequest } from "@/lib/queryClient";
import { useState } from "react";
import { format, isToday, isYesterday } from "date-fns";
import JournalEntryComponent from "@/components/journal/journal-entry";

export default function Journal() {
  const [newEntry, setNewEntry] = useState("");
  const [selectedMood, setSelectedMood] = useState<string | null>(null);
  const queryClient = useQueryClient();

  const { data: entries, isLoading } = useQuery<JournalEntry[]>({
    queryKey: ["/api/journal"],
  });

  const createEntryMutation = useMutation({
    mutationFn: async (entryData: { content: string; mood?: string }) => {
      const res = await apiRequest("POST", "/api/journal", entryData);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/journal"] });
      setNewEntry("");
      setSelectedMood(null);
    },
  });

  const moods = [
    { emoji: "😊", label: "Happy", value: "happy" },
    { emoji: "😌", label: "Calm", value: "calm" },
    { emoji: "😔", label: "Sad", value: "sad" },
    { emoji: "😤", label: "Frustrated", value: "frustrated" },
    { emoji: "🤔", label: "Thoughtful", value: "thoughtful" },
    { emoji: "😴", label: "Tired", value: "tired" },
  ];

  const handleSaveEntry = () => {
    if (newEntry.trim()) {
      createEntryMutation.mutate({
        content: newEntry.trim(),
        mood: selectedMood || undefined,
      });
    }
  };

  const formatDate = (date: Date) => {
    if (isToday(date)) return "Today";
    if (isYesterday(date)) return "Yesterday";
    return format(date, "MMMM d, yyyy");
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
        <div className="flex items-center space-x-3 mb-6">
          <PenTool className="h-8 w-8 text-primary-500" />
          <div>
            <h1 className="text-3xl font-bold text-slate-800">Daily Journal</h1>
            <p className="text-slate-600 mt-1">Reflect on your thoughts and experiences</p>
          </div>
        </div>

        {/* New Entry Section */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Calendar className="h-5 w-5 text-slate-400" />
              <span data-testid="text-current-date">{format(new Date(), "EEEE, MMMM d")}</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <Textarea
                placeholder="How are you feeling today? What are you grateful for? What did you learn?"
                value={newEntry}
                onChange={(e) => setNewEntry(e.target.value)}
                className="min-h-[120px] resize-none border-none bg-slate-50 focus:bg-white transition-colors"
                data-testid="input-journal-content"
              />
              
              {/* Mood Selection */}
              <div>
                <p className="text-sm font-medium text-slate-700 mb-2">How are you feeling?</p>
                <div className="flex flex-wrap gap-2">
                  {moods.map((mood) => (
                    <Button
                      key={mood.value}
                      variant={selectedMood === mood.value ? "default" : "outline"}
                      size="sm"
                      onClick={() => setSelectedMood(selectedMood === mood.value ? null : mood.value)}
                      className="h-auto p-2"
                      data-testid={`button-mood-${mood.value}`}
                    >
                      <span className="text-lg mr-2">{mood.emoji}</span>
                      <span className="text-xs">{mood.label}</span>
                    </Button>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between pt-4 border-t border-slate-200">
                <div className="flex items-center space-x-4">
                  <Button variant="ghost" size="sm" data-testid="button-add-photo">
                    <Camera className="h-4 w-4 mr-2" />
                    Photo
                  </Button>
                </div>
                <Button 
                  onClick={handleSaveEntry}
                  disabled={!newEntry.trim() || createEntryMutation.isPending}
                  className="bg-primary-500 hover:bg-primary-600"
                  data-testid="button-save-entry"
                >
                  <Save className="h-4 w-4 mr-2" />
                  {createEntryMutation.isPending ? "Saving..." : "Save Entry"}
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Journal Entries */}
      <div className="space-y-6">
        <h2 className="text-xl font-semibold text-slate-800">Previous Entries</h2>
        
        {!entries || entries.length === 0 ? (
          <Card>
            <CardContent className="p-8 text-center">
              <Heart className="h-12 w-12 text-slate-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-slate-800 mb-2">Start Your Journey</h3>
              <p className="text-slate-600">Your journal entries will appear here. Write your first entry above to get started.</p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {entries.map((entry) => (
              <JournalEntryComponent key={entry.id} entry={entry} />
            ))}
          </div>
        )}
      </div>
    </main>
  );
}

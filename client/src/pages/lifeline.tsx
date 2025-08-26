import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { 
  Plus, 
  Camera, 
  MapPin, 
  Heart, 
  Calendar,
  Filter,
  Search,
  Sparkles,
  Users,
  Brain,
  Briefcase
} from "lucide-react";
import { JournalEntry, LifeArea, ProgressEntry } from "@shared/schema";
import { apiRequest } from "@/lib/queryClient";
import { format, isToday, isYesterday } from "date-fns";

export default function LifeLine() {
  const [newMoment, setNewMoment] = useState("");
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [filterPillar, setFilterPillar] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const queryClient = useQueryClient();

  const { data: journalEntries, isLoading: entriesLoading } = useQuery<JournalEntry[]>({
    queryKey: ["/api/journal"],
  });

  const { data: progressEntries } = useQuery<ProgressEntry[]>({
    queryKey: ["/api/progress"],
  });

  const { data: lifeAreas } = useQuery<LifeArea[]>({
    queryKey: ["/api/life-areas"],
  });

  const createMomentMutation = useMutation({
    mutationFn: async (momentData: { content: string; tags?: string[] }) => {
      const res = await apiRequest("POST", "/api/journal", {
        content: momentData.content,
        tags: momentData.tags,
        isPrivate: true,
      });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/journal"] });
      setNewMoment("");
      setSelectedTags([]);
    },
  });

  const formatDate = (date: Date) => {
    const entryDate = new Date(date);
    if (isToday(entryDate)) return "Today";
    if (isYesterday(entryDate)) return "Yesterday";
    return format(entryDate, "MMMM d, yyyy");
  };

  const formatTime = (date: Date) => {
    return format(new Date(date), "h:mm a");
  };

  const getLifeAreaIcon = (name: string) => {
    switch (name.toLowerCase()) {
      case "health":
        return <Heart className="h-4 w-4" />;
      case "relationships":
        return <Users className="h-4 w-4" />;
      case "career":
        return <Briefcase className="h-4 w-4" />;
      case "personal growth":
        return <Brain className="h-4 w-4" />;
      default:
        return <Sparkles className="h-4 w-4" />;
    }
  };

  const pillarTags = lifeAreas?.map(area => area.name) || [];

  const handleAddMoment = () => {
    if (newMoment.trim()) {
      createMomentMutation.mutate({
        content: newMoment.trim(),
        tags: selectedTags.length > 0 ? selectedTags : undefined,
      });
    }
  };

  const toggleTag = (tag: string) => {
    setSelectedTags(prev => 
      prev.includes(tag) 
        ? prev.filter(t => t !== tag)
        : [...prev, tag]
    );
  };

  // Combine and sort all entries chronologically
  const allEntries = [
    ...(journalEntries || []).map(entry => ({
      ...entry,
      type: 'moment' as const,
    })),
    ...(progressEntries || []).map(entry => ({
      ...entry,
      type: 'milestone' as const,
    })),
  ].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  // Filter entries
  const filteredEntries = allEntries.filter(entry => {
    if (searchTerm && !entry.content?.toLowerCase().includes(searchTerm.toLowerCase())) {
      return false;
    }
    if (filterPillar && entry.type === 'moment' && 'tags' in entry) {
      return entry.tags?.includes(filterPillar);
    }
    return true;
  });

  if (entriesLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-indigo-900 flex items-center justify-center">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
          className="w-16 h-16 border-4 border-purple-400 border-t-transparent rounded-full"
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-indigo-900">
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 pb-24">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <h1 className="text-4xl font-light text-white mb-4">The Life Line</h1>
          <p className="text-slate-300 text-lg">Your infinite chronological narrative</p>
        </motion.div>

        {/* Add New Moment */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <Card className="mb-8 bg-white/10 backdrop-blur-md border-white/20">
            <CardContent className="p-6">
              <div className="space-y-4">
                <Textarea
                  placeholder="What's happening in your story today? Capture this moment..."
                  value={newMoment}
                  onChange={(e) => setNewMoment(e.target.value)}
                  className="min-h-[120px] bg-white/5 border-white/10 text-white placeholder-slate-400 resize-none focus:bg-white/10 transition-colors"
                  data-testid="input-new-moment"
                />
                
                {/* Pillar Tags */}
                <div>
                  <p className="text-sm font-medium text-slate-300 mb-2">Tag Life Pillars:</p>
                  <div className="flex flex-wrap gap-2">
                    {pillarTags.map((tag) => (
                      <Button
                        key={tag}
                        variant={selectedTags.includes(tag) ? "default" : "outline"}
                        size="sm"
                        onClick={() => toggleTag(tag)}
                        className={`h-auto p-2 ${
                          selectedTags.includes(tag)
                            ? "bg-purple-600 hover:bg-purple-700 text-white"
                            : "bg-white/5 border-white/20 text-slate-300 hover:bg-white/10"
                        }`}
                        data-testid={`tag-${tag.toLowerCase().replace(/\s+/g, '-')}`}
                      >
                        {getLifeAreaIcon(tag)}
                        <span className="ml-2 text-xs">{tag}</span>
                      </Button>
                    ))}
                  </div>
                </div>

                <div className="flex items-center justify-between pt-4 border-t border-white/10">
                  <div className="flex items-center space-x-4">
                    <Button variant="ghost" size="sm" className="text-slate-300 hover:text-white">
                      <Camera className="h-4 w-4 mr-2" />
                      Photo
                    </Button>
                    <Button variant="ghost" size="sm" className="text-slate-300 hover:text-white">
                      <MapPin className="h-4 w-4 mr-2" />
                      Location
                    </Button>
                  </div>
                  <Button 
                    onClick={handleAddMoment}
                    disabled={!newMoment.trim() || createMomentMutation.isPending}
                    className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white"
                    data-testid="button-add-moment"
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    {createMomentMutation.isPending ? "Adding..." : "Add Moment"}
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Filters */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="mb-8"
        >
          <div className="flex items-center space-x-4 mb-4">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-slate-400" />
              <Input
                placeholder="Search your story..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 bg-white/5 border-white/20 text-white placeholder-slate-400 focus:bg-white/10"
                data-testid="input-search"
              />
            </div>
            
            <div className="flex items-center space-x-2">
              <Filter className="h-4 w-4 text-slate-400" />
              <div className="flex space-x-1">
                <Button
                  variant={filterPillar === null ? "default" : "ghost"}
                  size="sm"
                  onClick={() => setFilterPillar(null)}
                  className="text-xs"
                >
                  All
                </Button>
                {pillarTags.map((pillar) => (
                  <Button
                    key={pillar}
                    variant={filterPillar === pillar ? "default" : "ghost"}
                    size="sm"
                    onClick={() => setFilterPillar(filterPillar === pillar ? null : pillar)}
                    className="text-xs"
                    data-testid={`filter-${pillar.toLowerCase().replace(/\s+/g, '-')}`}
                  >
                    {pillar}
                  </Button>
                ))}
              </div>
            </div>
          </div>
        </motion.div>

        {/* Life Line Feed */}
        <div className="space-y-6">
          <AnimatePresence>
            {filteredEntries.length === 0 ? (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-center py-16"
              >
                <Card className="bg-white/5 backdrop-blur-md border-white/10">
                  <CardContent className="p-12">
                    <Sparkles className="h-16 w-16 text-slate-400 mx-auto mb-6" />
                    <h3 className="text-xl font-light text-white mb-3">Your Story Awaits</h3>
                    <p className="text-slate-400 leading-relaxed">
                      This is where your life unfolds - moment by moment, memory by memory.
                      Add your first moment above to begin your personal archaeology.
                    </p>
                  </CardContent>
                </Card>
              </motion.div>
            ) : (
              filteredEntries.map((entry, index) => (
                <motion.div
                  key={`${entry.type}-${entry.id}`}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  data-testid={`entry-${entry.type}-${entry.id}`}
                >
                  <Card className="bg-white/5 backdrop-blur-md border-white/10 hover:bg-white/10 transition-all duration-300">
                    <CardContent className="p-6">
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex items-center space-x-3">
                          <Calendar className="h-4 w-4 text-slate-400" />
                          <div>
                            <span className="text-white font-medium">
                              {formatDate(entry.createdAt)}
                            </span>
                            <span className="text-slate-400 text-sm ml-2">
                              {formatTime(entry.createdAt)}
                            </span>
                          </div>
                        </div>
                        <Badge 
                          variant="outline" 
                          className={`${
                            entry.type === 'moment' 
                              ? 'bg-purple-500/20 text-purple-300 border-purple-400/30' 
                              : 'bg-blue-500/20 text-blue-300 border-blue-400/30'
                          }`}
                        >
                          {entry.type === 'moment' ? 'Moment' : 'Milestone'}
                        </Badge>
                      </div>

                      <div className="prose prose-invert max-w-none">
                        <p className="text-slate-300 leading-relaxed whitespace-pre-wrap">
                          {entry.content}
                        </p>
                      </div>

                      {'tags' in entry && entry.tags && entry.tags.length > 0 && (
                        <div className="flex flex-wrap gap-2 mt-4 pt-4 border-t border-white/10">
                          {entry.tags.map((tag, tagIndex) => (
                            <Badge 
                              key={tagIndex} 
                              variant="outline" 
                              className="bg-white/5 text-slate-400 border-white/20"
                            >
                              #{tag}
                            </Badge>
                          ))}
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </motion.div>
              ))
            )}
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}
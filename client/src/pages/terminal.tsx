import { useState, useRef, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { 
  Plus, 
  Upload, 
  Search,
  Filter,
  Terminal as TerminalIcon,
  ChevronRight,
  User,
  Clock,
  Database
} from "lucide-react";
import { JournalEntry, LifeArea, ProgressEntry } from "@shared/schema";
import { apiRequest } from "@/lib/queryClient";
import { format } from "date-fns";

export default function Terminal() {
  const [newLog, setNewLog] = useState("");
  const [selectedModules, setSelectedModules] = useState<string[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterModule, setFilterModule] = useState<string | null>(null);
  const [isLoggingMode, setIsLoggingMode] = useState(false);
  const terminalRef = useRef<HTMLDivElement>(null);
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

  const createLogMutation = useMutation({
    mutationFn: async (logData: { content: string; tags?: string[] }) => {
      const res = await apiRequest("POST", "/api/journal", {
        content: logData.content,
        tags: logData.tags,
        isPrivate: true,
      });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/journal"] });
      setNewLog("");
      setSelectedModules([]);
      setIsLoggingMode(false);
    },
  });

  const formatTimestamp = (date: Date) => {
    return format(new Date(date), 'HH:mm:ss');
  };

  const formatDate = (date: Date) => {
    return format(new Date(date), 'yyyy.MM.dd');
  };

  const getLogType = (entry: any) => {
    if (entry.type === 'milestone') return 'SYNC';
    if (entry.tags && entry.tags.length > 0) return 'USER_LOG';
    return 'MANUAL';
  };

  const handleCreateLog = () => {
    if (newLog.trim()) {
      createLogMutation.mutate({
        content: newLog.trim(),
        tags: selectedModules.length > 0 ? selectedModules : undefined,
      });
    }
  };

  const toggleModule = (moduleName: string) => {
    setSelectedModules(prev => 
      prev.includes(moduleName) 
        ? prev.filter(m => m !== moduleName)
        : [...prev, moduleName]
    );
  };

  // Combine and sort all entries chronologically
  const allEntries = [
    ...(journalEntries || []).map(entry => ({
      ...entry,
      type: 'user_log' as const,
    })),
    ...(progressEntries || []).map(entry => ({
      ...entry,
      type: 'milestone' as const,
    })),
    // Add some system entries for demonstration
    {
      id: 'sys_1',
      content: 'Daily data synchronization completed successfully',
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 2), // 2 hours ago
      type: 'system' as const,
      tags: ['system']
    },
    {
      id: 'sys_2', 
      content: 'Health module updated with 5.2km run data from external sync',
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 6), // 6 hours ago
      type: 'sync' as const,
      tags: ['health', 'fitness']
    }
  ].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  // Filter entries
  const filteredEntries = allEntries.filter(entry => {
    if (searchTerm && !entry.content.toLowerCase().includes(searchTerm.toLowerCase())) {
      return false;
    }
    if (filterModule && entry.type === 'user_log' && 'tags' in entry) {
      return entry.tags?.includes(filterModule);
    }
    return true;
  });

  useEffect(() => {
    if (terminalRef.current) {
      terminalRef.current.scrollTop = terminalRef.current.scrollHeight;
    }
  }, [filteredEntries]);

  if (entriesLoading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <motion.div
          animate={{ opacity: [0.5, 1, 0.5] }}
          transition={{ duration: 1.5, repeat: Infinity }}
          className="text-green-400 font-mono text-lg"
        >
          INITIALIZING TERMINAL...
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black text-green-400">
      {/* Terminal Header */}
      <div className="border-b border-green-400/30 bg-gray-900/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <TerminalIcon className="h-6 w-6 text-green-400" />
              <h1 className="text-xl font-bold font-mono tracking-wider">
                TERMINAL_SESSION
              </h1>
              <Badge className="bg-green-400/20 text-green-400 border-green-400/40 font-mono">
                ACTIVE
              </Badge>
            </div>
            <div className="flex items-center space-x-4">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setIsLoggingMode(!isLoggingMode)}
                className="border-green-400/40 text-green-400 hover:bg-green-400/10 font-mono"
                data-testid="button-new-log"
              >
                <Plus className="h-4 w-4 mr-2" />
                NEW_LOG
              </Button>
            </div>
          </div>
        </div>
      </div>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 pb-24">
        {/* Log Creation Interface */}
        <AnimatePresence>
          {isLoggingMode && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="mb-6"
            >
              <Card className="bg-gray-900/80 border-green-400/30 backdrop-blur-sm">
                <CardContent className="p-6">
                  <div className="space-y-4">
                    <div className="flex items-center space-x-2 text-sm font-mono text-green-400">
                      <ChevronRight className="h-4 w-4" />
                      <span>CREATE_NEW_LOG</span>
                    </div>
                    
                    <Textarea
                      placeholder="[USER_INPUT] Enter log content..."
                      value={newLog}
                      onChange={(e) => setNewLog(e.target.value)}
                      className="min-h-[120px] bg-black/50 border-green-400/30 text-green-400 placeholder-gray-500 font-mono text-sm resize-none focus:border-green-400"
                      data-testid="input-new-log"
                    />
                    
                    <div>
                      <div className="text-sm font-mono text-gray-400 mb-2">SELECT_MODULES:</div>
                      <div className="flex flex-wrap gap-2">
                        {lifeAreas?.map((area) => (
                          <Button
                            key={area.id}
                            variant={selectedModules.includes(area.name) ? "default" : "outline"}
                            size="sm"
                            onClick={() => toggleModule(area.name)}
                            className={`font-mono text-xs ${
                              selectedModules.includes(area.name)
                                ? "bg-green-400/20 text-green-400 border-green-400"
                                : "bg-gray-800 border-gray-600 text-gray-400 hover:border-green-400/50 hover:text-green-400"
                            }`}
                            data-testid={`module-${area.name.toLowerCase().replace(/\s+/g, '-')}`}
                          >
                            {area.name.toUpperCase()}
                          </Button>
                        ))}
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-4 border-t border-gray-700">
                      <div className="flex items-center space-x-4">
                        <Button variant="ghost" size="sm" className="text-gray-400 hover:text-green-400 font-mono">
                          <Upload className="h-4 w-4 mr-2" />
                          ATTACH_FILE
                        </Button>
                      </div>
                      <div className="flex items-center space-x-3">
                        <Button 
                          variant="ghost" 
                          onClick={() => setIsLoggingMode(false)}
                          className="text-gray-400 hover:text-red-400 font-mono"
                          data-testid="button-cancel-log"
                        >
                          CANCEL
                        </Button>
                        <Button 
                          onClick={handleCreateLog}
                          disabled={!newLog.trim() || createLogMutation.isPending}
                          className="bg-green-400/20 text-green-400 border-green-400 hover:bg-green-400/30 font-mono"
                          data-testid="button-submit-log"
                        >
                          {createLogMutation.isPending ? "LOGGING..." : "EXECUTE"}
                        </Button>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Terminal Controls */}
        <div className="flex items-center space-x-4 mb-6">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-500" />
            <Input
              placeholder="search logs..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 bg-black/50 border-green-400/30 text-green-400 placeholder-gray-500 font-mono text-sm focus:border-green-400"
              data-testid="input-search"
            />
          </div>
          
          <div className="flex items-center space-x-2">
            <Filter className="h-4 w-4 text-gray-500" />
            <div className="flex space-x-1">
              <Button
                variant={filterModule === null ? "default" : "ghost"}
                size="sm"
                onClick={() => setFilterModule(null)}
                className="font-mono text-xs"
              >
                ALL
              </Button>
              {lifeAreas?.slice(0, 3).map((area) => (
                <Button
                  key={area.id}
                  variant={filterModule === area.name ? "default" : "ghost"}
                  size="sm"
                  onClick={() => setFilterModule(filterModule === area.name ? null : area.name)}
                  className="font-mono text-xs"
                  data-testid={`filter-${area.name.toLowerCase().replace(/\s+/g, '-')}`}
                >
                  {area.name.toUpperCase()}
                </Button>
              ))}
            </div>
          </div>
        </div>

        {/* Terminal Output */}
        <Card className="bg-black border-green-400/30 min-h-[500px]">
          <CardContent className="p-0">
            <div 
              ref={terminalRef}
              className="h-[500px] overflow-y-auto p-6 font-mono text-sm"
              style={{ 
                backgroundImage: 'linear-gradient(rgba(34, 197, 94, 0.02) 1px, transparent 1px)',
                backgroundSize: '100% 20px'
              }}
            >
              {filteredEntries.length === 0 ? (
                <div className="flex items-center justify-center h-full text-gray-500">
                  <div className="text-center">
                    <Database className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <div>NO LOG ENTRIES FOUND</div>
                    <div className="text-xs mt-2">Execute NEW_LOG to create first entry</div>
                  </div>
                </div>
              ) : (
                <div className="space-y-2">
                  {filteredEntries.map((entry, index) => {
                    const logType = getLogType(entry);
                    
                    return (
                      <motion.div
                        key={`${entry.type}-${entry.id}`}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.05 }}
                        className="group hover:bg-green-400/5 p-2 rounded transition-colors"
                        data-testid={`log-entry-${entry.id}`}
                      >
                        <div className="flex items-start space-x-4">
                          <div className="text-gray-500 text-xs whitespace-nowrap">
                            [{formatDate(entry.createdAt)}]
                          </div>
                          <div className="text-cyan-400 text-xs whitespace-nowrap">
                            {formatTimestamp(entry.createdAt)}
                          </div>
                          <div className={`text-xs font-bold whitespace-nowrap ${
                            logType === 'SYNC' ? 'text-blue-400' :
                            logType === 'USER_LOG' ? 'text-yellow-400' :
                            logType === 'SYSTEM' ? 'text-purple-400' :
                            'text-green-400'
                          }`}>
                            {logType}:
                          </div>
                          <div className="flex-1 text-green-400 leading-relaxed">
                            {entry.content}
                          </div>
                        </div>
                        
                        {'tags' in entry && entry.tags && entry.tags.length > 0 && (
                          <div className="ml-32 mt-1 flex space-x-2">
                            {entry.tags.map((tag, tagIndex) => (
                              <Badge 
                                key={tagIndex} 
                                variant="outline" 
                                className="text-xs bg-gray-800/50 text-gray-400 border-gray-600 font-mono"
                              >
                                [MODULE:{tag.toUpperCase()}]
                              </Badge>
                            ))}
                          </div>
                        )}
                      </motion.div>
                    );
                  })}
                  
                  {/* Terminal cursor */}
                  <motion.div
                    animate={{ opacity: [1, 0, 1] }}
                    transition={{ duration: 1, repeat: Infinity }}
                    className="flex items-center space-x-2 text-green-400 mt-4"
                  >
                    <ChevronRight className="h-4 w-4" />
                    <span className="bg-green-400 w-2 h-4 inline-block" />
                  </motion.div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Terminal Status Bar */}
        <div className="mt-4 flex items-center justify-between text-xs font-mono text-gray-500">
          <div className="flex items-center space-x-4">
            <span>ENTRIES: {filteredEntries.length}</span>
            <span>SESSION: ACTIVE</span>
            <span>USER: {lifeAreas ? 'AUTHENTICATED' : 'PENDING'}</span>
          </div>
          <div className="flex items-center space-x-2">
            <Clock className="h-3 w-3" />
            <span>{new Date().toLocaleTimeString('en-US', { hour12: false })}</span>
          </div>
        </div>
      </main>
    </div>
  );
}
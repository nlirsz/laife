import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { 
  Brain, 
  Send, 
  Loader, 
  CheckCircle, 
  AlertCircle,
  Clock,
  Database,
  TrendingUp,
  BarChart3,
  Zap
} from "lucide-react";

interface QueryResult {
  id: string;
  query: string;
  response: string;
  timestamp: Date;
  processingTime: number;
  dataPoints: number;
  status: 'success' | 'error' | 'processing';
}

export default function CognitiveProcessor() {
  const [query, setQuery] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [queryHistory, setQueryHistory] = useState<QueryResult[]>([
    {
      id: '1',
      query: 'What was my most productive month in Career?',
      response: `ANALYSIS COMPLETE:\n\nBased on data correlation from your Career module, October 2024 shows highest productivity metrics:\n\n• Goal completion rate: 87%\n• Time allocation efficiency: 94%\n• Project milestone achievements: 12/13\n• Energy levels during work hours: 89% average\n\nKey factors contributing to peak performance:\n- Consistent sleep schedule (7.5h average)\n- Regular exercise routine maintained\n- Minimal context switching between projects\n- Strategic break intervals every 90 minutes\n\nRECOMMENDATION: Replicate October's schedule patterns for optimal performance.`,
      timestamp: new Date(Date.now() - 1000 * 60 * 30), // 30 minutes ago
      processingTime: 2847,
      dataPoints: 1284,
      status: 'success'
    },
    {
      id: '2', 
      query: 'Correlation between sleep and workout performance?',
      response: `CORRELATION ANALYSIS:\n\nStrong positive correlation identified (r = 0.78):\n\n• Sleep duration vs workout intensity: +78% correlation\n• Sleep quality score vs recovery time: +65% correlation\n• REM sleep % vs cognitive performance: +71% correlation\n\nOptimal performance windows:\n- 7-8.5 hours sleep → Peak workout performance\n- Sleep before 23:00 → 23% better recovery metrics\n- Consistent wake time → 31% improved energy levels\n\nANOMALIES DETECTED:\n- 3 instances where 6h sleep still yielded high performance\n- Common factor: 90min+ meditation session previous day\n\nSUGGESTION: Prioritize sleep consistency over duration for sustained performance.`,
      timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2), // 2 hours ago  
      processingTime: 3421,
      dataPoints: 2156,
      status: 'success'
    }
  ]);

  const systemMetrics = {
    totalQueries: 847,
    avgResponseTime: 2.3,
    dataPointsProcessed: 125847,
    accuracyScore: 94.2
  };

  const suggestedQueries = [
    "Which life module needs the most attention this week?",
    "What patterns exist in my energy levels vs productivity?",
    "Analyze my goal completion rate over the last 3 months",
    "Find connections between mood and external factors",
    "What time of day am I most creative based on my logs?"
  ];

  const handleProcessQuery = async () => {
    if (!query.trim()) return;

    setIsProcessing(true);
    
    // Simulate processing
    const processingStartTime = Date.now();
    
    // Add processing entry
    const processingQuery: QueryResult = {
      id: Date.now().toString(),
      query: query.trim(),
      response: '',
      timestamp: new Date(),
      processingTime: 0,
      dataPoints: 0,
      status: 'processing'
    };
    
    setQueryHistory(prev => [processingQuery, ...prev]);
    setQuery("");
    
    // Simulate AI processing delay
    await new Promise(resolve => setTimeout(resolve, 2000 + Math.random() * 2000));
    
    const processingTime = Date.now() - processingStartTime;
    const dataPoints = Math.floor(Math.random() * 3000) + 500;
    
    // Generate mock response based on query
    const response = generateMockResponse(query.trim());
    
    // Update with result
    setQueryHistory(prev => 
      prev.map(item => 
        item.id === processingQuery.id 
          ? {
              ...item,
              response,
              processingTime,
              dataPoints,
              status: 'success' as const
            }
          : item
      )
    );
    
    setIsProcessing(false);
  };

  const generateMockResponse = (query: string): string => {
    const lowerQuery = query.toLowerCase();
    
    if (lowerQuery.includes('productivity') || lowerQuery.includes('performance')) {
      return `PRODUCTIVITY ANALYSIS:\n\nCurrent performance metrics indicate:\n• Peak productivity hours: 09:00-11:30 and 14:00-16:30\n• Optimal task duration: 45-60 minute focused blocks\n• Context switching penalty: -23% efficiency per switch\n\nRECOMMENDATIONS:\n- Schedule high-cognitive tasks during peak hours\n- Implement strict communication blocks\n- Use 15-minute breaks between focus sessions\n\nPERFORMANCE TREND: +12% improvement over last 30 days`;
    }
    
    if (lowerQuery.includes('goal') || lowerQuery.includes('progress')) {
      return `GOAL ANALYSIS COMPLETE:\n\nCurrent status across all modules:\n• Active goals: 8\n• Completion rate: 73% (above baseline)\n• Average time to completion: 28 days\n• Success factors: Clear deadlines, daily tracking\n\nRISK FACTORS IDENTIFIED:\n- 2 goals showing minimal progress (<15% in 14 days)\n- Resource allocation conflict in Career module\n\nACTIONABLE INSIGHTS:\n- Consolidate similar goals to reduce cognitive load\n- Implement weekly review cycles\n- Set intermediate milestones for long-term goals`;
    }
    
    if (lowerQuery.includes('health') || lowerQuery.includes('energy')) {
      return `HEALTH MODULE ANALYSIS:\n\nBiometric correlation matrix:\n• Sleep quality vs energy: +0.82 correlation\n• Exercise frequency vs mood: +0.67 correlation  \n• Nutrition consistency vs cognitive performance: +0.71\n\nOPTIMIZATION OPPORTUNITIES:\n- Sleep timing shows 47min variability (target: <30min)\n- Exercise intensity could increase 15% safely\n- Hydration levels 23% below optimal range\n\nPREDICTIVE MODEL:\nMaintaining current trajectory → 89% probability of energy level improvement within 14 days`;
    }
    
    return `ANALYSIS PROCESSING...\n\nQuery processed against your personal data matrix:\n• Data points analyzed: ${Math.floor(Math.random() * 2000) + 1000}\n• Correlation algorithms applied: 7\n• Pattern recognition confidence: ${Math.floor(Math.random() * 20) + 75}%\n\nINSIGHTS GENERATED:\nBased on your historical patterns and current metrics, the system has identified several relevant correlations and actionable recommendations. Your data shows consistent patterns that suggest optimization opportunities across multiple life modules.\n\nRECOMMENDATION: Continue current tracking protocols and implement suggested adjustments for measured improvement.`;
  };

  return (
    <div className="min-h-screen bg-black text-green-400">
      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 pb-24">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <div className="flex items-center justify-center space-x-4 mb-4">
            <Brain className="h-8 w-8 text-cyan-400" />
            <h1 className="text-4xl font-bold font-mono tracking-wider text-green-400">
              COGNITIVE_PROCESSOR
            </h1>
          </div>
          <p className="text-gray-400 font-mono text-sm">
            Natural language query interface for personal data analysis
          </p>
        </motion.div>

        {/* System Metrics */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8"
        >
          <Card className="bg-gray-900/80 border-green-400/30 backdrop-blur-sm">
            <CardContent className="p-4 text-center">
              <Database className="h-6 w-6 text-blue-400 mx-auto mb-2" />
              <div className="text-lg font-bold font-mono text-white">{systemMetrics.totalQueries}</div>
              <div className="text-xs text-gray-400 uppercase tracking-wider">Total Queries</div>
            </CardContent>
          </Card>
          
          <Card className="bg-gray-900/80 border-green-400/30 backdrop-blur-sm">
            <CardContent className="p-4 text-center">
              <Clock className="h-6 w-6 text-yellow-400 mx-auto mb-2" />
              <div className="text-lg font-bold font-mono text-white">{systemMetrics.avgResponseTime}s</div>
              <div className="text-xs text-gray-400 uppercase tracking-wider">Avg Response</div>
            </CardContent>
          </Card>
          
          <Card className="bg-gray-900/80 border-green-400/30 backdrop-blur-sm">
            <CardContent className="p-4 text-center">
              <BarChart3 className="h-6 w-6 text-purple-400 mx-auto mb-2" />
              <div className="text-lg font-bold font-mono text-white">{systemMetrics.dataPointsProcessed.toLocaleString()}</div>
              <div className="text-xs text-gray-400 uppercase tracking-wider">Data Points</div>
            </CardContent>
          </Card>
          
          <Card className="bg-gray-900/80 border-green-400/30 backdrop-blur-sm">
            <CardContent className="p-4 text-center">
              <TrendingUp className="h-6 w-6 text-green-400 mx-auto mb-2" />
              <div className="text-lg font-bold font-mono text-white">{systemMetrics.accuracyScore}%</div>
              <div className="text-xs text-gray-400 uppercase tracking-wider">Accuracy</div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Query Interface */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="mb-8"
        >
          <Card className="bg-gray-900/80 border-green-400/30 backdrop-blur-sm">
            <CardContent className="p-6">
              <div className="space-y-4">
                <div className="flex items-center space-x-2 text-sm font-mono text-cyan-400">
                  <span>QUERY_INPUT &gt;</span>
                </div>
                
                <Textarea
                  placeholder="Enter natural language query (e.g., 'What patterns exist in my productivity data?')"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  className="min-h-[100px] bg-black/50 border-green-400/30 text-green-400 placeholder-gray-500 font-mono text-sm resize-none focus:border-green-400"
                  data-testid="input-query"
                />
                
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2 text-xs font-mono text-gray-400">
                    <Zap className="h-3 w-3" />
                    <span>AI PROCESSING ENABLED</span>
                  </div>
                  <Button
                    onClick={handleProcessQuery}
                    disabled={!query.trim() || isProcessing}
                    className="bg-green-400/20 text-green-400 border-green-400 hover:bg-green-400/30 font-mono"
                    data-testid="button-process-query"
                  >
                    {isProcessing ? (
                      <>
                        <Loader className="h-4 w-4 mr-2 animate-spin" />
                        PROCESSING
                      </>
                    ) : (
                      <>
                        <Send className="h-4 w-4 mr-2" />
                        EXECUTE
                      </>
                    )}
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Suggested Queries */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="mb-8"
        >
          <Card className="bg-gray-900/80 border-green-400/30 backdrop-blur-sm">
            <CardContent className="p-6">
              <h3 className="text-sm font-mono text-cyan-400 mb-4">SUGGESTED_QUERIES</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {suggestedQueries.map((suggestion, index) => (
                  <Button
                    key={index}
                    variant="ghost"
                    className="h-auto p-3 text-left justify-start text-gray-300 hover:text-green-400 hover:bg-green-400/10 border border-gray-700 hover:border-green-400/30 font-mono text-sm"
                    onClick={() => setQuery(suggestion)}
                    data-testid={`suggestion-${index}`}
                  >
                    "{suggestion}"
                  </Button>
                ))}
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Query Results */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
        >
          <h2 className="text-lg font-bold font-mono text-green-400 mb-4">QUERY_HISTORY</h2>
          <div className="space-y-6">
            <AnimatePresence>
              {queryHistory.map((result, index) => (
                <motion.div
                  key={result.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  data-testid={`query-result-${result.id}`}
                >
                  <Card className="bg-gray-900/80 border-green-400/30 backdrop-blur-sm">
                    <CardContent className="p-6">
                      {/* Query Header */}
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex-1">
                          <div className="flex items-center space-x-2 mb-2">
                            <Badge 
                              className={`font-mono text-xs ${
                                result.status === 'success' ? 'bg-green-400/20 text-green-400 border-green-400/40' :
                                result.status === 'processing' ? 'bg-yellow-400/20 text-yellow-400 border-yellow-400/40' :
                                'bg-red-400/20 text-red-400 border-red-400/40'
                              }`}
                            >
                              {result.status.toUpperCase()}
                            </Badge>
                            <div className="text-xs font-mono text-gray-400">
                              {result.timestamp.toLocaleTimeString('en-US', { hour12: false })}
                            </div>
                          </div>
                          <div className="font-mono text-sm text-cyan-400 mb-3">
                            QUERY &gt; {result.query}
                          </div>
                        </div>
                        <div className="flex items-center space-x-2">
                          {result.status === 'success' && <CheckCircle className="h-5 w-5 text-green-400" />}
                          {result.status === 'processing' && <Loader className="h-5 w-5 text-yellow-400 animate-spin" />}
                          {result.status === 'error' && <AlertCircle className="h-5 w-5 text-red-400" />}
                        </div>
                      </div>

                      {/* Response */}
                      {result.status === 'processing' ? (
                        <div className="bg-black/50 p-4 rounded border border-gray-700">
                          <div className="flex items-center space-x-2 text-yellow-400 font-mono text-sm">
                            <Loader className="h-4 w-4 animate-spin" />
                            <span>PROCESSING QUERY... ANALYZING DATA PATTERNS...</span>
                          </div>
                        </div>
                      ) : result.response && (
                        <div className="bg-black/50 p-4 rounded border border-gray-700">
                          <pre className="text-green-400 font-mono text-sm whitespace-pre-wrap leading-relaxed">
                            {result.response}
                          </pre>
                        </div>
                      )}

                      {/* Metrics */}
                      {result.status === 'success' && (
                        <div className="flex items-center justify-between mt-4 pt-4 border-t border-gray-700 text-xs font-mono text-gray-400">
                          <div className="flex items-center space-x-4">
                            <span>PROCESSING_TIME: {result.processingTime}ms</span>
                            <span>DATA_POINTS: {result.dataPoints}</span>
                          </div>
                          <div className="flex items-center space-x-1">
                            <CheckCircle className="h-3 w-3 text-green-400" />
                            <span className="text-green-400">ANALYSIS_COMPLETE</span>
                          </div>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>

          {queryHistory.length === 0 && (
            <Card className="bg-gray-900/80 border-green-400/30 backdrop-blur-sm">
              <CardContent className="p-12 text-center">
                <Brain className="h-16 w-16 text-gray-500 mx-auto mb-6 opacity-50" />
                <h3 className="text-lg font-mono text-gray-400 mb-3">NO_QUERIES_EXECUTED</h3>
                <p className="text-gray-500 font-mono text-sm leading-relaxed">
                  Enter a natural language query above to begin cognitive processing<br/>
                  of your personal data patterns and insights.
                </p>
              </CardContent>
            </Card>
          )}
        </motion.div>
      </main>
    </div>
  );
}
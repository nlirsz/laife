import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { 
  Brain, 
  Send, 
  Loader, 
  CheckCircle2, 
  AlertCircle,
  Clock,
  BarChart3,
  TrendingUp,
  Lightbulb,
  Search,
  Zap
} from "lucide-react";

interface InsightResult {
  id: string;
  query: string;
  response: string;
  timestamp: Date;
  processingTime: number;
  confidence: number;
  status: 'success' | 'error' | 'processing';
  category: 'productivity' | 'health' | 'goals' | 'patterns' | 'recommendations';
}

export default function CognitiveProcessor() {
  const [query, setQuery] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [insights, setInsights] = useState<InsightResult[]>([
    {
      id: '1',
      query: 'Qual foi meu mês mais produtivo na carreira?',
      response: `**ANÁLISE CONCLUÍDA:**

Com base nos dados do seu módulo Carreira, outubro de 2024 apresentou os melhores indicadores de produtividade:

**Métricas Principais:**
• Taxa de conclusão de objetivos: 87%
• Eficiência na alocação de tempo: 94%
• Marcos de projetos alcançados: 12/13
• Níveis de energia durante trabalho: 89% em média

**Fatores que contribuíram para o pico:**
- Rotina de sono consistente (média 7.5h)
- Exercícios regulares mantidos
- Mínima alternância entre projetos
- Intervalos estratégicos a cada 90 minutos

**Recomendação:** Replicar os padrões de outubro para otimizar performance.`,
      timestamp: new Date(Date.now() - 1000 * 60 * 30), // 30 minutes ago
      processingTime: 2847,
      confidence: 94,
      status: 'success',
      category: 'productivity'
    },
    {
      id: '2', 
      query: 'Existe correlação entre sono e performance nos treinos?',
      response: `**ANÁLISE DE CORRELAÇÃO:**

Identificada forte correlação positiva (r = 0.78):

**Correlações Principais:**
• Duração do sono vs intensidade do treino: +78%
• Qualidade do sono vs tempo de recuperação: +65%
• % sono REM vs performance cognitiva: +71%

**Janelas de Performance Ótima:**
- 7-8.5 horas de sono → Performance máxima nos treinos
- Dormir antes das 23h → 23% melhor recuperação
- Horário de acordar consistente → 31% mais energia

**Anomalias Detectadas:**
- 3 casos com 6h sono e alta performance
- Fator comum: sessão de meditação 90min+ no dia anterior

**Sugestão:** Priorizar consistência do sono sobre duração para performance sustentável.`,
      timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2), // 2 hours ago  
      processingTime: 3421,
      confidence: 89,
      status: 'success',
      category: 'health'
    }
  ]);

  const systemMetrics = {
    totalInsights: 47,
    avgResponseTime: 2.8,
    accuracyRate: 92.1,
    activeQueries: 3
  };

  const suggestedQueries = [
    "Que área da vida precisa de mais atenção esta semana?",
    "Quais padrões existem entre meu humor e fatores externos?",
    "Analise minha taxa de conclusão de objetivos nos últimos 3 meses",
    "Em que horário do dia sou mais criativo baseado nos meus registros?",
    "Quais hábitos têm maior impacto na minha energia?"
  ];

  const handleProcessQuery = async () => {
    if (!query.trim()) return;

    setIsProcessing(true);
    
    // Simulate processing
    const processingStartTime = Date.now();
    
    // Add processing entry
    const processingInsight: InsightResult = {
      id: Date.now().toString(),
      query: query.trim(),
      response: '',
      timestamp: new Date(),
      processingTime: 0,
      confidence: 0,
      status: 'processing',
      category: 'patterns'
    };
    
    setInsights(prev => [processingInsight, ...prev]);
    setQuery("");
    
    // Simulate AI processing delay
    await new Promise(resolve => setTimeout(resolve, 2000 + Math.random() * 2000));
    
    const processingTime = Date.now() - processingStartTime;
    const confidence = Math.floor(Math.random() * 20) + 80;
    
    // Generate mock response based on query
    const response = generateMockResponse(query.trim());
    
    // Update with result
    setInsights(prev => 
      prev.map(item => 
        item.id === processingInsight.id 
          ? {
              ...item,
              response,
              processingTime,
              confidence,
              status: 'success' as const,
              category: inferCategory(query.trim())
            }
          : item
      )
    );
    
    setIsProcessing(false);
  };

  const inferCategory = (query: string): InsightResult['category'] => {
    const lowerQuery = query.toLowerCase();
    if (lowerQuery.includes('produtiv') || lowerQuery.includes('trabalho') || lowerQuery.includes('carreira')) return 'productivity';
    if (lowerQuery.includes('saúde') || lowerQuery.includes('energia') || lowerQuery.includes('sono')) return 'health';
    if (lowerQuery.includes('objetivo') || lowerQuery.includes('meta')) return 'goals';
    if (lowerQuery.includes('recomend') || lowerQuery.includes('sugest')) return 'recommendations';
    return 'patterns';
  };

  const generateMockResponse = (query: string): string => {
    const lowerQuery = query.toLowerCase();
    
    if (lowerQuery.includes('produtiv') || lowerQuery.includes('performance')) {
      return `**ANÁLISE DE PRODUTIVIDADE:**\n\nSeus indicadores atuais mostram:\n• Horários de pico: 09:00-11:30 e 14:00-16:30\n• Duração ótima de tarefas: blocos de 45-60 minutos\n• Penalidade por troca de contexto: -23% eficiência\n\n**RECOMENDAÇÕES:**\n- Agendar tarefas cognitivas nos horários de pico\n- Implementar blocos de comunicação rígidos\n- Usar pausas de 15 minutos entre sessões\n\n**TENDÊNCIA:** +12% melhoria nos últimos 30 dias`;
    }
    
    if (lowerQuery.includes('objetivo') || lowerQuery.includes('progresso')) {
      return `**ANÁLISE DE OBJETIVOS:**\n\nStatus atual em todos os módulos:\n• Objetivos ativos: 8\n• Taxa de conclusão: 73% (acima da linha base)\n• Tempo médio para conclusão: 28 dias\n• Fatores de sucesso: Prazos claros, acompanhamento diário\n\n**FATORES DE RISCO:**\n- 2 objetivos com progresso mínimo (<15% em 14 dias)\n- Conflito de alocação de recursos no módulo Carreira\n\n**INSIGHTS ACIONÁVEIS:**\n- Consolidar objetivos similares para reduzir carga cognitiva\n- Implementar ciclos de revisão semanais\n- Definir marcos intermediários para objetivos de longo prazo`;
    }
    
    return `**PROCESSAMENTO DE CONSULTA:**\n\nAnálise realizada contra sua matriz de dados pessoais:\n• Pontos de dados analisados: ${Math.floor(Math.random() * 2000) + 1000}\n• Algoritmos de correlação aplicados: 5\n• Confiança no reconhecimento de padrões: ${Math.floor(Math.random() * 20) + 75}%\n\n**INSIGHTS IDENTIFICADOS:**\nCom base nos seus padrões históricos e métricas atuais, o sistema identificou várias correlações relevantes e oportunidades de otimização em múltiplos módulos da vida.\n\n**RECOMENDAÇÃO:** Continue os protocolos atuais de rastreamento e implemente os ajustes sugeridos para melhoria mensurável.`;
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'productivity':
        return <TrendingUp className="h-4 w-4" />;
      case 'health':
        return <BarChart3 className="h-4 w-4" />;
      case 'goals':
        return <CheckCircle2 className="h-4 w-4" />;
      case 'recommendations':
        return <Lightbulb className="h-4 w-4" />;
      default:
        return <Search className="h-4 w-4" />;
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'productivity':
        return 'bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400';
      case 'health':
        return 'bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400';
      case 'goals':
        return 'bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400';
      case 'recommendations':
        return 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-600 dark:text-yellow-400';
      default:
        return 'bg-gray-100 dark:bg-gray-900/30 text-gray-600 dark:text-gray-400';
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 pb-24">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <div className="flex items-center justify-center space-x-4 mb-4">
            <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
              <Brain className="h-8 w-8 text-blue-600 dark:text-blue-400" />
            </div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
              Insights Inteligentes
            </h1>
          </div>
          <p className="text-gray-600 dark:text-gray-400">
            Faça perguntas sobre seus dados pessoais em linguagem natural
          </p>
        </motion.div>

        {/* System Metrics */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8"
        >
          <Card className="shadow-soft">
            <CardContent className="p-4 text-center">
              <Brain className="h-6 w-6 text-blue-600 mx-auto mb-2" />
              <div className="text-xl font-bold text-gray-900 dark:text-white">{systemMetrics.totalInsights}</div>
              <div className="text-xs text-gray-600 dark:text-gray-400">Insights Gerados</div>
            </CardContent>
          </Card>
          
          <Card className="shadow-soft">
            <CardContent className="p-4 text-center">
              <Clock className="h-6 w-6 text-green-600 mx-auto mb-2" />
              <div className="text-xl font-bold text-gray-900 dark:text-white">{systemMetrics.avgResponseTime}s</div>
              <div className="text-xs text-gray-600 dark:text-gray-400">Tempo Médio</div>
            </CardContent>
          </Card>
          
          <Card className="shadow-soft">
            <CardContent className="p-4 text-center">
              <TrendingUp className="h-6 w-6 text-purple-600 mx-auto mb-2" />
              <div className="text-xl font-bold text-gray-900 dark:text-white">{systemMetrics.accuracyRate}%</div>
              <div className="text-xs text-gray-600 dark:text-gray-400">Precisão</div>
            </CardContent>
          </Card>
          
          <Card className="shadow-soft">
            <CardContent className="p-4 text-center">
              <Zap className="h-6 w-6 text-orange-600 mx-auto mb-2" />
              <div className="text-xl font-bold text-gray-900 dark:text-white">{systemMetrics.activeQueries}</div>
              <div className="text-xs text-gray-600 dark:text-gray-400">Processando</div>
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
          <Card className="shadow-soft">
            <CardHeader>
              <CardTitle className="flex items-center">
                <Search className="h-5 w-5 mr-2 text-blue-600" />
                Nova Consulta
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <Textarea
                placeholder="Faça uma pergunta sobre seus dados (ex: 'Que padrões existem na minha produtividade?')"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="min-h-[80px] resize-none"
                data-testid="input-query"
              />
              
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2 text-sm text-gray-600 dark:text-gray-400">
                  <Zap className="h-4 w-4" />
                  <span>IA Processamento Ativo</span>
                </div>
                <Button
                  onClick={handleProcessQuery}
                  disabled={!query.trim() || isProcessing}
                  className="bg-blue-600 hover:bg-blue-700 text-white"
                  data-testid="button-process-query"
                >
                  {isProcessing ? (
                    <>
                      <Loader className="h-4 w-4 mr-2 animate-spin" />
                      Processando
                    </>
                  ) : (
                    <>
                      <Send className="h-4 w-4 mr-2" />
                      Analisar
                    </>
                  )}
                </Button>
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
          <Card className="shadow-soft">
            <CardHeader>
              <CardTitle>Sugestões de Consulta</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {suggestedQueries.map((suggestion, index) => (
                  <Button
                    key={index}
                    variant="ghost"
                    className="h-auto p-4 text-left justify-start text-gray-700 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-800 border border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600"
                    onClick={() => setQuery(suggestion)}
                    data-testid={`suggestion-${index}`}
                  >
                    <Lightbulb className="h-4 w-4 mr-3 text-yellow-500" />
                    <span className="text-sm">{suggestion}</span>
                  </Button>
                ))}
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Insights Results */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
        >
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-6">
            Histórico de Insights
          </h2>
          <div className="space-y-6">
            <AnimatePresence>
              {insights.map((result, index) => (
                <motion.div
                  key={result.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  data-testid={`insight-result-${result.id}`}
                >
                  <Card className="shadow-soft hover:shadow-medium transition-shadow duration-200">
                    <CardContent className="p-6">
                      {/* Query Header */}
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex-1">
                          <div className="flex items-center space-x-2 mb-2">
                            <Badge 
                              className={`${getCategoryColor(result.category)} text-xs`}
                            >
                              {getCategoryIcon(result.category)}
                              <span className="ml-1 capitalize">{result.category}</span>
                            </Badge>
                            <div className="text-xs text-gray-600 dark:text-gray-400">
                              {result.timestamp.toLocaleString('pt-BR')}
                            </div>
                            {result.status === 'success' && (
                              <Badge variant="secondary" className="text-xs">
                                {result.confidence}% confiança
                              </Badge>
                            )}
                          </div>
                          <div className="text-sm font-medium text-gray-900 dark:text-white mb-3 p-3 bg-gray-50 dark:bg-gray-900/50 rounded-lg">
                            {result.query}
                          </div>
                        </div>
                        <div className="flex items-center space-x-2">
                          {result.status === 'success' && <CheckCircle2 className="h-5 w-5 text-green-500" />}
                          {result.status === 'processing' && <Loader className="h-5 w-5 text-blue-500 animate-spin" />}
                          {result.status === 'error' && <AlertCircle className="h-5 w-5 text-red-500" />}
                        </div>
                      </div>

                      {/* Response */}
                      {result.status === 'processing' ? (
                        <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg border border-blue-200 dark:border-blue-800">
                          <div className="flex items-center space-x-2 text-blue-700 dark:text-blue-300">
                            <Loader className="h-4 w-4 animate-spin" />
                            <span className="text-sm font-medium">Analisando seus dados... aguarde</span>
                          </div>
                        </div>
                      ) : result.response && (
                        <div className="bg-white dark:bg-gray-900/50 p-4 rounded-lg border border-gray-200 dark:border-gray-700">
                          <pre className="text-gray-900 dark:text-gray-100 text-sm whitespace-pre-wrap leading-relaxed font-sans">
                            {result.response}
                          </pre>
                        </div>
                      )}

                      {/* Metrics */}
                      {result.status === 'success' && (
                        <div className="flex items-center justify-between mt-4 pt-4 border-t border-gray-200 dark:border-gray-700 text-xs text-gray-600 dark:text-gray-400">
                          <div className="flex items-center space-x-4">
                            <span>Tempo: {result.processingTime}ms</span>
                            <span>Confiança: {result.confidence}%</span>
                          </div>
                          <div className="flex items-center space-x-1">
                            <CheckCircle2 className="h-3 w-3 text-green-500" />
                            <span className="text-green-600 dark:text-green-400">Análise Concluída</span>
                          </div>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>

          {insights.length === 0 && (
            <Card className="shadow-soft">
              <CardContent className="p-12 text-center">
                <Brain className="h-16 w-16 text-gray-400 mx-auto mb-6" />
                <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-3">
                  Nenhum insight gerado ainda
                </h3>
                <p className="text-gray-600 dark:text-gray-400 leading-relaxed max-w-md mx-auto">
                  Faça sua primeira pergunta acima para começar a descobrir padrões interessantes nos seus dados pessoais.
                </p>
              </CardContent>
            </Card>
          )}
        </motion.div>
      </main>
    </div>
  );
}
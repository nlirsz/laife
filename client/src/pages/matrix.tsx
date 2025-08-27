import React, { useState, useEffect } from 'react';
import { useConnections } from '@/hooks/use-connections';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Activity, Calendar, Music, Gamepad2, Mountain, Youtube,
  Dumbbell, Instagram, Settings, RefreshCw, CheckCircle,
  XCircle, Clock, AlertCircle, Loader2, ExternalLink, Plus, X,
  Heart, Briefcase, DollarSign, TrendingUp
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface IntegrationConfig {
  id: string;
  name: string;
  description: string;
  icon: React.ComponentType<any>;
  category: 'health' | 'social' | 'productivity' | 'entertainment' | 'finance';
  features: string[];
  authUrl?: string;
  requiresKey?: boolean;
  color: string;
  status: 'connected' | 'disconnected' | 'loading' | 'error';
  lastSync?: Date;
  dataPoints?: number;
}

const INTEGRATION_CONFIGS: IntegrationConfig[] = [
  {
    id: 'google-fit',
    name: 'Google Fit',
    description: 'Sincronize dados de fitness e atividade física',
    icon: Dumbbell,
    category: 'health',
    features: ['Passos diários', 'Calorias queimadas', 'Distância percorrida', 'Frequência cardíaca'],
    authUrl: '/api/integrations/connect/google',
    color: 'from-red-500 to-red-600',
    status: 'disconnected'
  },
  {
    id: 'google-calendar',
    name: 'Google Calendar',
    description: 'Integre seus eventos e compromissos',
    icon: Calendar,
    category: 'productivity',
    features: ['Eventos próximos', 'Lembretes', 'Análise de tempo', 'Sincronização automática'],
    authUrl: '/api/integrations/connect/google',
    color: 'from-blue-500 to-blue-600',
    status: 'disconnected'
  },
  {
    id: 'spotify',
    name: 'Spotify',
    description: 'Conecte sua música e hábitos de escuta',
    icon: Music,
    category: 'entertainment',
    features: ['Músicas mais tocadas', 'Tempo de escuta', 'Humor musical', 'Playlists'],
    authUrl: '/api/integrations/connect/spotify',
    color: 'from-green-500 to-green-600',
    status: 'disconnected'
  },
  {
    id: 'youtube',
    name: 'YouTube',
    description: 'Analise seu tempo e conteúdo assistido',
    icon: Youtube,
    category: 'entertainment',
    features: ['Tempo assistido', 'Categorias preferidas', 'Produtividade', 'Histórico'],
    authUrl: '/api/integrations/connect/google',
    color: 'from-red-500 to-red-700',
    status: 'disconnected'
  },
  {
    id: 'steam',
    name: 'Steam',
    description: 'Conecte usando seu Steam ID para ver dados de jogos',
    icon: Gamepad2,
    category: 'entertainment',
    features: ['Perfil público', 'Jogos recentes', 'Conquistas', 'Estatísticas'],
    authUrl: '/api/integrations/connect/steam',
    color: 'from-blue-800 to-blue-900',
    status: 'disconnected'
  },
  {
    id: 'strava',
    name: 'Strava',
    description: 'Acompanhe corridas e atividades esportivas',
    icon: Mountain,
    category: 'health',
    features: ['Atividades recentes', 'Performance', 'Rotas', 'Comunidade'],
    authUrl: '/api/integrations/connect/strava',
    color: 'from-orange-500 to-orange-600',
    status: 'disconnected'
  },
  {
    id: 'instagram',
    name: 'Instagram',
    description: 'Conecte suas fotos e stories',
    icon: Instagram,
    category: 'social',
    features: ['Posts recentes', 'Stories', 'Insights', 'Engagement'],
    authUrl: '/api/integrations/connect/instagram',
    color: 'from-pink-500 to-purple-600',
    status: 'disconnected'
  }
];

const StatusIcon = ({ status }: { status: IntegrationConfig['status'] }) => {
  switch (status) {
    case 'connected':
      return <CheckCircle className="h-5 w-5 text-green-500" />;
    case 'loading':
      return <Loader2 className="h-5 w-5 text-blue-500 animate-spin" />;
    case 'error':
      return <AlertCircle className="h-5 w-5 text-red-500" />;
    default:
      return <XCircle className="h-5 w-5 text-gray-400" />;
  }
};

const StatusBadge = ({ status, lastSync }: { status: IntegrationConfig['status'], lastSync?: Date }) => {
  const getStatusColor = () => {
    switch (status) {
      case 'connected': return 'bg-green-100 text-green-800 border-green-200';
      case 'loading': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'error': return 'bg-red-100 text-red-800 border-red-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getStatusText = () => {
    switch (status) {
      case 'connected':
        return lastSync ? `Conectado • ${lastSync.toLocaleDateString()}` : 'Conectado';
      case 'loading': return 'Conectando...';
      case 'error': return 'Erro na conexão';
      default: return 'Desconectado';
    }
  };

  return (
    <Badge variant="outline" className={`${getStatusColor()} flex items-center gap-1`}>
      <StatusIcon status={status} />
      {getStatusText()}
    </Badge>
  );
};

export default function Matrix() {
  const [integrations, setIntegrations] = useState<IntegrationConfig[]>(INTEGRATION_CONFIGS);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [isRefreshing, setIsRefreshing] = useState(false);
  const { toast } = useToast();

  const categories = [
    { id: 'all', name: 'Todas', icon: Settings },
    { id: 'health', name: 'Saúde', icon: Heart },
    { id: 'social', name: 'Social', icon: Instagram },
    { id: 'productivity', name: 'Produtividade', icon: Briefcase },
    { id: 'entertainment', name: 'Entretenimento', icon: Youtube },
    { id: 'finance', name: 'Finanças', icon: DollarSign }
  ];

  const checkConnectionStatus = async (integrationId: string) => {
    try {
      const token = localStorage.getItem('token');
      if (!token) return false;

      const response = await fetch(`/api/integrations/${integrationId}/status`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.ok) {
        const data = await response.json();
        return data.connected;
      } else if (response.status === 401) {
        // Try to refresh token if possible
        const refreshResponse = await fetch(`/api/integrations/${integrationId}/refresh`, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        
        if (refreshResponse.ok) {
          // Retry status check after refresh
          const retryResponse = await fetch(`/api/integrations/${integrationId}/status`, {
            headers: {
              'Authorization': `Bearer ${token}`
            }
          });
          
          if (retryResponse.ok) {
            const data = await retryResponse.json();
            return data.connected;
          }
        }
      }
      return false;
    } catch (error) {
      console.error('Error checking connection status:', error);
      return false;
    }
  };

  const updateIntegrationStatus = (id: string, status: IntegrationConfig['status'], lastSync?: Date) => {
    setIntegrations(prev =>
      prev.map(integration =>
        integration.id === id
          ? { ...integration, status, lastSync }
          : integration
      )
    );
  };

  const disconnectIntegration = async (integrationId: string) => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`/api/integrations/${integrationId}/disconnect`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        updateIntegrationStatus(integrationId, 'disconnected');
        toast({
          title: "✅ Desconectado com sucesso!",
          description: "A integração foi removida da sua conta.",
        });
      }
    } catch (error) {
      console.error('Error disconnecting:', error);
      toast({
        title: "❌ Erro ao desconectar",
        description: "Tente novamente em alguns instantes.",
        variant: "destructive",
      });
    }
  };

  const connectIntegration = async (integration: IntegrationConfig) => {
    updateIntegrationStatus(integration.id, 'loading');

    if (integration.authUrl) {
      const width = 600;
      const height = 700;
      const left = window.screenX + (window.outerWidth - width) / 2;
      const top = window.screenY + (window.outerHeight - height) / 2;

      const popup = window.open(
        integration.authUrl,
        'oauth',
        `width=${width},height=${height},left=${left},top=${top},scrollbars=yes,resizable=yes`
      );

      if (popup) {
        const checkClosed = setInterval(() => {
          if (popup.closed) {
            clearInterval(checkClosed);
            setTimeout(() => checkStatus(integration.id), 1000);
          }
        }, 1000);

        const messageListener = (event: MessageEvent) => {
          if (event.origin !== window.location.origin) return;

          if (event.data.success) {
            updateIntegrationStatus(integration.id, 'connected', new Date());
            toast({
              title: "✅ Conectado com sucesso!",
              description: `${integration.name} foi conectado à sua conta.`,
            });
          } else if (event.data.error) {
            updateIntegrationStatus(integration.id, 'error');
            toast({
              title: "❌ Erro na conexão",
              description: event.data.error,
              variant: "destructive",
            });
          }

          window.removeEventListener('message', messageListener);
        };

        window.addEventListener('message', messageListener);
      } else {
        updateIntegrationStatus(integration.id, 'error');
        toast({
          title: "🚫 Erro ao abrir janela",
          description: "Por favor, permita pop-ups para conectar este serviço.",
          variant: "destructive",
        });
      }
    }
  };

  const checkStatus = async (integrationId: string) => {
    const isConnected = await checkConnectionStatus(integrationId);
    updateIntegrationStatus(
      integrationId,
      isConnected ? 'connected' : 'disconnected',
      isConnected ? new Date() : undefined
    );
  };

  const refreshAllConnections = async () => {
    setIsRefreshing(true);
    for (const integration of integrations) {
      await checkStatus(integration.id);
    }
    setIsRefreshing(false);
  };

  useEffect(() => {
    refreshAllConnections();
  }, []);

  const filteredIntegrations = selectedCategory === 'all'
    ? integrations
    : integrations.filter(int => int.category === selectedCategory);

  const connectedCount = integrations.filter(int => int.status === 'connected').length;

  return (
    <div className="min-h-screen bg-black text-white p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent">
              Matrix - Central de Integrações
            </h1>
            <p className="text-gray-400 mt-2">
              Conecte seus serviços favoritos para uma experiência completa
            </p>
            <div className="flex items-center gap-4 mt-3">
              <Badge variant="outline" className="bg-green-900/20 text-green-400 border-green-400/20">
                {connectedCount} de {integrations.length} conectados
              </Badge>
              <Button
                onClick={refreshAllConnections}
                variant="outline"
                size="sm"
                disabled={isRefreshing}
                className="bg-gray-900 border-gray-700 hover:bg-gray-800"
              >
                {isRefreshing ? (
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                ) : (
                  <RefreshCw className="h-4 w-4 mr-2" />
                )}
                Atualizar Status
              </Button>
            </div>
          </div>
        </div>

        {/* Categories */}
        <Tabs value={selectedCategory} onValueChange={setSelectedCategory} className="mb-8">
          <TabsList className="bg-gray-900 border-gray-700 p-1">
            {categories.map((category) => (
              <TabsTrigger
                key={category.id}
                value={category.id}
                className="flex items-center gap-2 data-[state=active]:bg-blue-600 data-[state=active]:text-white"
              >
                <category.icon className="h-4 w-4" />
                {category.name}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>

        {/* Integrations Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredIntegrations.map((integration) => (
            <Card key={integration.id} className="bg-gray-900 border-gray-700 hover:border-gray-600 transition-all duration-200">
              <CardHeader className="pb-4">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${integration.color} p-2.5 flex items-center justify-center`}>
                      <integration.icon className="h-6 w-6 text-white" />
                    </div>
                    <div>
                      <CardTitle className="text-lg text-white">{integration.name}</CardTitle>
                      <p className="text-sm text-gray-400 mt-1">{integration.description}</p>
                    </div>
                  </div>
                </div>
                <StatusBadge status={integration.status} lastSync={integration.lastSync} />
              </CardHeader>

              <CardContent className="pt-0">
                <div className="space-y-4">
                  {/* Features */}
                  <div>
                    <h4 className="text-sm font-medium text-gray-300 mb-2">Recursos:</h4>
                    <div className="flex flex-wrap gap-1">
                      {integration.features.slice(0, 3).map((feature, index) => (
                        <Badge key={index} variant="secondary" className="text-xs bg-gray-800 text-gray-300">
                          {feature}
                        </Badge>
                      ))}
                      {integration.features.length > 3 && (
                        <Badge variant="secondary" className="text-xs bg-gray-800 text-gray-300">
                          +{integration.features.length - 3} mais
                        </Badge>
                      )}
                    </div>
                  </div>

                  {/* Action Button */}
                  <div className="pt-2">
                    {integration.status === 'connected' ? (
                      <div className="flex gap-2">
                        <Button
                          onClick={() => disconnectIntegration(integration.id)}
                          variant="outline"
                          size="sm"
                          className="flex-1 bg-red-900/20 border-red-500/20 text-red-400 hover:bg-red-900/30"
                        >
                          Desconectar
                        </Button>
                        <Button
                          onClick={() => checkStatus(integration.id)}
                          variant="outline"
                          size="sm"
                          className="bg-gray-800 border-gray-600 text-gray-300 hover:bg-gray-700"
                        >
                          <ExternalLink className="h-4 w-4" />
                        </Button>
                      </div>
                    ) : (
                      <Button
                        onClick={() => connectIntegration(integration)}
                        disabled={integration.status === 'loading'}
                        className={`w-full bg-gradient-to-r ${integration.color} hover:opacity-90 text-white font-medium`}
                      >
                        {integration.status === 'loading' ? (
                          <>
                            <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                            Conectando...
                          </>
                        ) : (
                          <>
                            Conectar {integration.name}
                            <ExternalLink className="h-4 w-4 ml-2" />
                          </>
                        )}
                      </Button>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Quick Stats */}
        <div className="mt-12 grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card className="bg-gradient-to-br from-green-900/20 to-green-800/20 border-green-500/20">
            <CardContent className="p-4 text-center">
              <CheckCircle className="h-8 w-8 text-green-400 mx-auto mb-2" />
              <div className="text-2xl font-bold text-white">{connectedCount}</div>
              <div className="text-sm text-green-400">Conectadas</div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-blue-900/20 to-blue-800/20 border-blue-500/20">
            <CardContent className="p-4 text-center">
              <TrendingUp className="h-8 w-8 text-blue-400 mx-auto mb-2" />
              <div className="text-2xl font-bold text-white">{integrations.length}</div>
              <div className="text-sm text-blue-400">Disponíveis</div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-purple-900/20 to-purple-800/20 border-purple-500/20">
            <CardContent className="p-4 text-center">
              <Heart className="h-8 w-8 text-purple-400 mx-auto mb-2" />
              <div className="text-2xl font-bold text-white">
                {integrations.filter(i => i.category === 'health').length}
              </div>
              <div className="text-sm text-purple-400">Saúde</div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-orange-900/20 to-orange-800/20 border-orange-500/20">
            <CardContent className="p-4 text-center">
              <Clock className="h-8 w-8 text-orange-400 mx-auto mb-2" />
              <div className="text-2xl font-bold text-white">24/7</div>
              <div className="text-sm text-orange-400">Sincronização</div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import ConnectionStatus from "@/components/integrations/connection-status";
import IntegrationDashboard from "@/components/integrations/integration-dashboard";
import { useConnections } from "@/hooks/use-connections";
import { 
  Wifi, 
  Activity, 
  Music, 
  Gamepad2, 
  MapPin,
  Calendar,
  Youtube,
  Settings,
  Link,
  Database,
  Shield
} from "lucide-react";

const availableIntegrations = [
  {
    id: 'google-fit',
    name: 'Google Fit',
    description: 'Sincronize dados de fitness e atividade física',
    icon: Activity,
    category: 'health' as const,
    features: ['Passos diários', 'Calorias queimadas', 'Distância percorrida'],
    authUrl: '/api/auth/google'
  },
  {
    id: 'google-calendar',
    name: 'Google Calendar',
    description: 'Integre seus eventos e compromissos',
    icon: Calendar,
    category: 'productivity' as const,
    features: ['Eventos próximos', 'Lembretes', 'Análise de tempo'],
    authUrl: '/api/auth/google'
  },
  {
    id: 'spotify',
    name: 'Spotify',
    description: 'Conecte sua música e hábitos de escuta',
    icon: Music,
    category: 'lifestyle' as const,
    features: ['Músicas mais tocadas', 'Tempo de escuta', 'Humor musical'],
    authUrl: '/api/auth/spotify'
  },
  {
    id: 'youtube',
    name: 'YouTube',
    description: 'Analise seu tempo e conteúdo assistido',
    icon: Youtube,
    category: 'lifestyle' as const,
    features: ['Tempo assistido', 'Categorias preferidas', 'Produtividade'],
    authUrl: '/api/auth/google'
  },
  {
    id: 'steam',
    name: 'Steam',
    description: 'Monitore suas atividades de jogos',
    icon: Gamepad2,
    category: 'entertainment' as const,
    features: ['Tempo de jogo', 'Conquistas', 'Jogos favoritos'],
    requiresKey: true
  },
  {
    id: 'strava',
    name: 'Strava',
    description: 'Acompanhe corridas e atividades esportivas',
    icon: MapPin,
    category: 'health' as const,
    features: ['Atividades recentes', 'Performance', 'Rotas'],
    authUrl: '/api/auth/strava'
  }
];

const categories = {
  health: { name: 'Saúde', color: 'bg-green-600', iconColor: 'text-green-600', count: 2 },
  productivity: { name: 'Produtividade', color: 'bg-blue-600', iconColor: 'text-blue-600', count: 1 },
  lifestyle: { name: 'Estilo de Vida', color: 'bg-purple-600', iconColor: 'text-purple-600', count: 2 },
  entertainment: { name: 'Entretenimento', color: 'bg-orange-600', iconColor: 'text-orange-600', count: 1 }
};

export default function Matrix() {
  const { connections, handleConnect, handleDisconnect, checkConnectionStatus } = useConnections();
  const [integrations, setIntegrations] = useState(availableIntegrations.map(integration => ({
    ...integration,
    status: 'inactive' as const
  })));

  useEffect(() => {
    // Verificar status das conexões ao carregar
    availableIntegrations.forEach(integration => {
      checkConnectionStatus(integration.id);
    });
  }, []);

  useEffect(() => {
    // Atualizar status baseado nas conexões
    setIntegrations(prev => prev.map(integration => {
      const connection = connections.find(c => c.id === integration.id);
      return {
        ...integration,
        status: connection?.status || 'inactive'
      };
    }));
  }, [connections]);

  const connectedCount = integrations.filter(i => i.status === 'active').length;
  const totalCount = integrations.length;

  const handleIntegrationConnect = async (integration: any) => {
    const connectionData = {
      ...integration,
      connected: false,
      status: 'inactive' as const
    };
    await handleConnect(connectionData);
  };

  const handleIntegrationDisconnect = async (integration: any) => {
    const connectionData = {
      ...integration,
      connected: true,
      status: 'active' as const
    };
    await handleDisconnect(connectionData);
  };

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold flex items-center gap-2">
              <Database className="w-8 h-8 text-blue-600" />
              Conexões
            </h1>
            <p className="text-muted-foreground">
              Centro de integração com serviços externos
            </p>
          </div>
          <Badge variant="outline" className="text-lg px-4 py-2">
            {connectedCount}/{totalCount} Conectados
          </Badge>
        </div>

        {/* Connection Status Overview */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Wifi className="w-5 h-5" />
              Status da Matriz
            </CardTitle>
            <CardDescription>
              Visão geral das suas conexões ativas
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {Object.entries(categories).map(([key, category]) => (
                <div key={key} className="text-center space-y-2">
                  <div className={`w-4 h-4 rounded-full ${category.color} mx-auto`} />
                  <div className="text-sm font-medium">{category.name}</div>
                  <div className="text-2xl font-bold">{category.count}</div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      <Separator />

      {/* Integration Dashboard */}
      <IntegrationDashboard />

      <Separator />

      {/* Available Integrations */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-semibold">Integrações Disponíveis</h2>
          <Button variant="outline" size="sm">
            <Settings className="w-4 h-4 mr-2" />
            Configurações
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {integrations.map((integration) => {
            const Icon = integration.icon;
            const category = categories[integration.category as keyof typeof categories];
            
            return (
              <Card key={integration.id} className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div className={`p-2 rounded-lg bg-background border-2 border-current ${category.iconColor}`}>
                        <Icon className="w-5 h-5" />
                      </div>
                      <div>
                        <CardTitle className="text-lg">{integration.name}</CardTitle>
                        <Badge variant="secondary" className="text-xs">
                          {category.name}
                        </Badge>
                      </div>
                    </div>
                    <ConnectionStatus 
                      status={integration.status}
                    />
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <CardDescription>
                    {integration.description}
                  </CardDescription>
                  
                  <div className="space-y-2">
                    <div className="text-sm font-medium">Recursos:</div>
                    <ul className="text-sm text-muted-foreground space-y-1">
                      {integration.features.map((feature, index) => (
                        <li key={index} className="flex items-center gap-2">
                          <div className="w-1 h-1 rounded-full bg-current" />
                          {feature}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="flex gap-2 pt-2">
                    {integration.status === 'active' ? (
                      <>
                        <Button 
                          variant="outline" 
                          size="sm" 
                          className="flex-1"
                          disabled={integration.status === 'loading'}
                        >
                          <Settings className="w-4 h-4 mr-2" />
                          Configurar
                        </Button>
                        <Button 
                          variant="destructive" 
                          size="sm"
                          onClick={() => handleIntegrationDisconnect(integration)}
                          disabled={integration.status === 'loading'}
                        >
                          Desconectar
                        </Button>
                      </>
                    ) : (
                      <Button 
                        className="flex-1" 
                        size="sm"
                        onClick={() => handleIntegrationConnect(integration)}
                        disabled={integration.status === 'loading'}
                      >
                        <Link className="w-4 h-4 mr-2" />
                        {integration.status === 'loading' ? 'Conectando...' : 'Conectar'}
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>

      {/* Security Notice */}
      <Card className="border-yellow-200 bg-yellow-50 dark:border-yellow-800 dark:bg-yellow-950">
        <CardContent className="pt-6">
          <div className="flex items-start gap-3">
            <Shield className="w-5 h-5 text-yellow-600 dark:text-yellow-400 mt-0.5" />
            <div className="space-y-1">
              <h3 className="font-medium text-yellow-800 dark:text-yellow-200">
                Segurança e Privacidade
              </h3>
              <p className="text-sm text-yellow-700 dark:text-yellow-300">
                Suas conexões são criptografadas e seguras. Você pode desconectar qualquer integração a qualquer momento. 
                Os dados são usados apenas para melhorar sua experiência no Laife.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

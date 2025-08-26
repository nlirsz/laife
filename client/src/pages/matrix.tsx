import { useState } from "react";
import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { 
  Network,
  Smartphone,
  Activity,
  Heart,
  Camera,
  Music,
  MapPin,
  Wifi,
  WifiOff,
  Settings,
  Plus,
  ExternalLink,
  CheckCircle2,
  AlertCircle
} from "lucide-react";

interface Connection {
  id: string;
  name: string;
  icon: any;
  connected: boolean;
  lastSync?: Date;
  dataPoints?: number;
  status: 'active' | 'inactive' | 'error';
  category: 'health' | 'social' | 'productivity' | 'entertainment' | 'finance';
  description: string;
}

export default function Matrix() {
  const [connections, setConnections] = useState<Connection[]>([
    {
      id: 'strava',
      name: 'Strava',
      icon: Activity,
      connected: true,
      lastSync: new Date(Date.now() - 1000 * 60 * 30), // 30 minutes ago
      dataPoints: 847,
      status: 'active',
      category: 'health',
      description: 'Atividades físicas e treinos'
    },
    {
      id: 'apple-health',
      name: 'Apple Health',
      icon: Heart,
      connected: true,
      lastSync: new Date(Date.now() - 1000 * 60 * 15), // 15 minutes ago  
      dataPoints: 2341,
      status: 'active',
      category: 'health',
      description: 'Dados de saúde e bem-estar'
    },
    {
      id: 'instagram',
      name: 'Instagram',
      icon: Camera,
      connected: false,
      status: 'inactive',
      category: 'social',
      description: 'Fotos e momentos sociais'
    },
    {
      id: 'spotify',
      name: 'Spotify',
      icon: Music,
      connected: true,
      lastSync: new Date(Date.now() - 1000 * 60 * 60), // 1 hour ago
      dataPoints: 156,
      status: 'active',
      category: 'entertainment',
      description: 'Histórico musical e preferências'
    },
    {
      id: 'google-location',
      name: 'Google Location',
      icon: MapPin,
      connected: false,
      status: 'inactive',
      category: 'productivity',
      description: 'Localização e padrões de movimento'
    },
    {
      id: 'github',
      name: 'GitHub',
      icon: Smartphone,
      connected: true,
      lastSync: new Date(Date.now() - 1000 * 60 * 45), // 45 minutes ago
      dataPoints: 234,
      status: 'active',
      category: 'productivity',
      description: 'Atividade de desenvolvimento'
    }
  ]);

  const toggleConnection = (connectionId: string) => {
    setConnections(prev => 
      prev.map(conn => 
        conn.id === connectionId 
          ? { 
              ...conn, 
              connected: !conn.connected,
              status: !conn.connected ? 'active' : 'inactive',
              lastSync: !conn.connected ? new Date() : undefined
            }
          : conn
      )
    );
  };

  const connectedServices = connections.filter(conn => conn.connected).length;
  const totalDataPoints = connections.reduce((sum, conn) => sum + (conn.dataPoints || 0), 0);

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'health':
        return 'bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400';
      case 'social':
        return 'bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400';
      case 'productivity':
        return 'bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400';
      case 'entertainment':
        return 'bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400';
      case 'finance':
        return 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-600 dark:text-yellow-400';
      default:
        return 'bg-gray-100 dark:bg-gray-900/30 text-gray-600 dark:text-gray-400';
    }
  };

  const getStatusIcon = (status: string, connected: boolean) => {
    if (!connected) return <WifiOff className="h-4 w-4 text-gray-400" />;
    
    switch (status) {
      case 'active':
        return <CheckCircle2 className="h-4 w-4 text-green-500" />;
      case 'error':
        return <AlertCircle className="h-4 w-4 text-red-500" />;
      default:
        return <Wifi className="h-4 w-4 text-blue-500" />;
    }
  };

  const formatLastSync = (date?: Date) => {
    if (!date) return 'Nunca';
    
    const now = new Date();
    const diffInMinutes = Math.floor((now.getTime() - date.getTime()) / (1000 * 60));
    
    if (diffInMinutes < 1) return 'Agora mesmo';
    if (diffInMinutes < 60) return `${diffInMinutes} min atrás`;
    
    const diffInHours = Math.floor(diffInMinutes / 60);
    if (diffInHours < 24) return `${diffInHours}h atrás`;
    
    const diffInDays = Math.floor(diffInHours / 24);
    return `${diffInDays}d atrás`;
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 pb-24">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
            Conexões
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Gerencie suas integrações e fontes de dados
          </p>
        </motion.div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <Card className="shadow-soft">
              <CardContent className="p-6">
                <div className="flex items-center">
                  <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
                    <Network className="h-6 w-6 text-blue-600 dark:text-blue-400" />
                  </div>
                  <div className="ml-4">
                    <h3 className="text-2xl font-bold text-gray-900 dark:text-white">
                      {connectedServices}
                    </h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      Serviços conectados
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <Card className="shadow-soft">
              <CardContent className="p-6">
                <div className="flex items-center">
                  <div className="p-2 bg-green-100 dark:bg-green-900/30 rounded-lg">
                    <Activity className="h-6 w-6 text-green-600 dark:text-green-400" />
                  </div>
                  <div className="ml-4">
                    <h3 className="text-2xl font-bold text-gray-900 dark:text-white">
                      {totalDataPoints.toLocaleString()}
                    </h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      Pontos de dados
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <Card className="shadow-soft">
              <CardContent className="p-6">
                <div className="flex items-center">
                  <div className="p-2 bg-purple-100 dark:bg-purple-900/30 rounded-lg">
                    <Settings className="h-6 w-6 text-purple-600 dark:text-purple-400" />
                  </div>
                  <div className="ml-4">
                    <h3 className="text-2xl font-bold text-gray-900 dark:text-white">
                      {Math.round((connectedServices / connections.length) * 100)}%
                    </h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      Taxa de conexão
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>

        {/* Connections Grid */}
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
              Suas Integrações
            </h2>
            <Button variant="outline" className="text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white">
              <Plus className="h-4 w-4 mr-2" />
              Adicionar Nova
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {connections.map((connection, index) => {
              const Icon = connection.icon;
              
              return (
                <motion.div
                  key={connection.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  data-testid={`connection-${connection.id}`}
                >
                  <Card className="shadow-soft hover:shadow-medium transition-shadow duration-200">
                    <CardContent className="p-6">
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex items-center space-x-3">
                          <div className={`p-2 rounded-lg ${getCategoryColor(connection.category)}`}>
                            <Icon className="h-6 w-6" />
                          </div>
                          <div>
                            <h3 className="font-medium text-gray-900 dark:text-white">
                              {connection.name}
                            </h3>
                            <p className="text-sm text-gray-600 dark:text-gray-400">
                              {connection.description}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center space-x-2">
                          {getStatusIcon(connection.status, connection.connected)}
                          <Switch
                            checked={connection.connected}
                            onCheckedChange={() => toggleConnection(connection.id)}
                          />
                        </div>
                      </div>

                      <div className="space-y-3">
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-gray-600 dark:text-gray-400">Status:</span>
                          <Badge 
                            variant={connection.connected ? "default" : "secondary"}
                            className="text-xs"
                          >
                            {connection.connected ? 'Conectado' : 'Desconectado'}
                          </Badge>
                        </div>

                        {connection.connected && (
                          <>
                            <div className="flex items-center justify-between text-sm">
                              <span className="text-gray-600 dark:text-gray-400">Última sinc:</span>
                              <span className="text-gray-900 dark:text-white">
                                {formatLastSync(connection.lastSync)}
                              </span>
                            </div>

                            {connection.dataPoints && (
                              <div className="flex items-center justify-between text-sm">
                                <span className="text-gray-600 dark:text-gray-400">Dados:</span>
                                <span className="text-gray-900 dark:text-white">
                                  {connection.dataPoints.toLocaleString()} pontos
                                </span>
                              </div>
                            )}
                          </>
                        )}

                        <div className="pt-3 border-t border-gray-100 dark:border-gray-800">
                          <Button
                            variant="ghost"
                            size="sm"
                            className="w-full text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white"
                          >
                            <Settings className="h-4 w-4 mr-2" />
                            Configurações
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              );
            })}
          </div>
        </div>

        {/* Add New Connection */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8 }}
          className="mt-12"
        >
          <Card className="shadow-soft border-dashed">
            <CardContent className="p-12 text-center">
              <div className="w-16 h-16 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-6">
                <Plus className="h-8 w-8 text-gray-400" />
              </div>
              <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-3">
                Conectar Novo Serviço
              </h3>
              <p className="text-gray-600 dark:text-gray-400 mb-6 max-w-md mx-auto">
                Adicione mais integrações para enriquecer seus dados pessoais e obter insights mais completos.
              </p>
              <Button className="bg-blue-600 hover:bg-blue-700 text-white">
                <Plus className="h-4 w-4 mr-2" />
                Explorar Integrações
              </Button>
            </CardContent>
          </Card>
        </motion.div>
      </main>
    </div>
  );
}
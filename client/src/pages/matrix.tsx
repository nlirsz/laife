import { useState } from "react";
import { motion } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Music, 
  Calendar, 
  Gamepad2, 
  Camera, 
  MapPin, 
  Clock,
  Zap,
  Link as LinkIcon,
  Settings,
  Shield,
  Users,
  Activity
} from "lucide-react";

interface Connection {
  id: string;
  name: string;
  icon: React.ComponentType<any>;
  description: string;
  connected: boolean;
  lastSync?: string;
  dataPoints?: number;
  status: 'active' | 'connecting' | 'disconnected' | 'error';
  color: string;
}

export default function Matrix() {
  const [connections, setConnections] = useState<Connection[]>([
    {
      id: 'spotify',
      name: 'Spotify',
      icon: Music,
      description: 'Music listening patterns, mood tracking through music',
      connected: true,
      lastSync: '2 minutes ago',
      dataPoints: 1247,
      status: 'active',
      color: 'green'
    },
    {
      id: 'google-calendar',
      name: 'Google Calendar',
      icon: Calendar,
      description: 'Schedule analysis, time allocation insights',
      connected: true,
      lastSync: '5 minutes ago',
      dataPoints: 892,
      status: 'active',
      color: 'blue'
    },
    {
      id: 'steam',
      name: 'Steam',
      icon: Gamepad2,
      description: 'Gaming habits, leisure time tracking',
      connected: false,
      status: 'disconnected',
      color: 'purple'
    },
    {
      id: 'instagram',
      name: 'Instagram',
      icon: Camera,
      description: 'Visual memories, social interactions',
      connected: false,
      status: 'disconnected',
      color: 'pink'
    },
    {
      id: 'google-maps',
      name: 'Google Maps',
      icon: MapPin,
      description: 'Location history, travel patterns',
      connected: true,
      lastSync: '1 hour ago',
      dataPoints: 2456,
      status: 'active',
      color: 'orange'
    },
    {
      id: 'rescuetime',
      name: 'RescueTime',
      icon: Clock,
      description: 'Productivity tracking, digital wellness',
      connected: false,
      status: 'disconnected',
      color: 'teal'
    }
  ]);

  const handleConnect = (connectionId: string) => {
    setConnections(prev => 
      prev.map(conn => 
        conn.id === connectionId 
          ? { ...conn, status: 'connecting' as const }
          : conn
      )
    );
    
    // Simulate connection process
    setTimeout(() => {
      setConnections(prev => 
        prev.map(conn => 
          conn.id === connectionId 
            ? { 
                ...conn, 
                connected: true, 
                status: 'active' as const,
                lastSync: 'Just now',
                dataPoints: Math.floor(Math.random() * 1000) + 100
              }
            : conn
        )
      );
    }, 2000);
  };

  const handleDisconnect = (connectionId: string) => {
    setConnections(prev => 
      prev.map(conn => 
        conn.id === connectionId 
          ? { 
              ...conn, 
              connected: false, 
              status: 'disconnected' as const,
              lastSync: undefined,
              dataPoints: undefined
            }
          : conn
      )
    );
  };

  const getStatusColor = (status: Connection['status']) => {
    switch (status) {
      case 'active':
        return 'bg-green-500/20 text-green-300 border-green-400/30';
      case 'connecting':
        return 'bg-yellow-500/20 text-yellow-300 border-yellow-400/30';
      case 'error':
        return 'bg-red-500/20 text-red-300 border-red-400/30';
      default:
        return 'bg-slate-500/20 text-slate-400 border-slate-400/30';
    }
  };

  const getConnectionPosition = (index: number, total: number) => {
    const angle = (index / total) * 2 * Math.PI;
    const radius = 200;
    return {
      x: Math.cos(angle) * radius,
      y: Math.sin(angle) * radius,
    };
  };

  const connectedServices = connections.filter(conn => conn.connected).length;
  const totalDataPoints = connections.reduce((sum, conn) => sum + (conn.dataPoints || 0), 0);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-indigo-900">
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 pb-24">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <h1 className="text-4xl md:text-5xl font-light text-white mb-4">The Matrix</h1>
          <p className="text-xl text-slate-300 font-light">
            Connect your digital ecosystem
          </p>
          <div className="mt-6 flex justify-center space-x-8">
            <div className="text-center">
              <div className="text-3xl font-light text-white">{connectedServices}</div>
              <div className="text-sm text-slate-400 uppercase tracking-wider">Connected</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-light text-white">{totalDataPoints.toLocaleString()}</div>
              <div className="text-sm text-slate-400 uppercase tracking-wider">Data Points</div>
            </div>
          </div>
        </motion.div>

        {/* Matrix Visualization */}
        <div className="flex items-center justify-center min-h-[600px] relative mb-16">
          {/* Central Hub */}
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ duration: 0.8, type: "spring" }}
            className="absolute z-20"
          >
            <div className="w-20 h-20 bg-gradient-to-br from-purple-500 via-pink-500 to-indigo-500 rounded-full flex items-center justify-center shadow-2xl border-4 border-white/20">
              <Users className="h-8 w-8 text-white" />
            </div>
            <div className="absolute -bottom-8 left-1/2 transform -translate-x-1/2 text-white text-sm font-medium">
              You
            </div>
          </motion.div>

          {/* Connection Nodes */}
          {connections.map((connection, index) => {
            const position = getConnectionPosition(index, connections.length);
            const Icon = connection.icon;
            
            return (
              <motion.div
                key={connection.id}
                initial={{ opacity: 0, scale: 0 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ 
                  duration: 0.8, 
                  delay: index * 0.1,
                  type: "spring" 
                }}
                className="absolute cursor-pointer group"
                style={{
                  transform: `translate(${position.x}px, ${position.y}px)`,
                }}
                data-testid={`connection-${connection.id}`}
              >
                {/* Data Flow Animation */}
                {connection.connected && (
                  <motion.div
                    className="absolute bg-gradient-to-r from-transparent via-purple-400 to-transparent h-px opacity-60"
                    style={{
                      width: Math.sqrt(position.x ** 2 + position.y ** 2),
                      transform: `rotate(${Math.atan2(position.y, position.x)}rad)`,
                      transformOrigin: 'left center',
                      left: -position.x,
                      top: '50%',
                    }}
                  >
                    <motion.div
                      className="absolute w-2 h-2 bg-purple-400 rounded-full"
                      animate={{
                        x: [0, Math.sqrt(position.x ** 2 + position.y ** 2)],
                      }}
                      transition={{
                        duration: 2,
                        repeat: Infinity,
                        ease: "linear",
                        delay: index * 0.3,
                      }}
                    />
                  </motion.div>
                )}
                
                {/* Connection Node */}
                <div 
                  className={`w-16 h-16 rounded-full flex items-center justify-center shadow-xl border-2 transition-all duration-300 ${
                    connection.connected
                      ? `bg-gradient-to-br from-${connection.color}-400 to-${connection.color}-600 border-white/30`
                      : 'bg-white/10 border-white/20'
                  }`}
                >
                  <Icon className={`h-6 w-6 ${connection.connected ? 'text-white' : 'text-slate-400'}`} />
                </div>
                
                {/* Status Indicator */}
                <div className="absolute -top-1 -right-1">
                  {connection.status === 'connecting' ? (
                    <motion.div
                      className="w-4 h-4 bg-yellow-400 rounded-full"
                      animate={{ scale: [1, 1.2, 1] }}
                      transition={{ duration: 1, repeat: Infinity }}
                    />
                  ) : connection.connected ? (
                    <div className="w-4 h-4 bg-green-400 rounded-full" />
                  ) : (
                    <div className="w-4 h-4 bg-slate-500 rounded-full" />
                  )}
                </div>

                {/* Service Name */}
                <div className="absolute -bottom-6 left-1/2 transform -translate-x-1/2 text-white text-xs font-medium text-center whitespace-nowrap">
                  {connection.name}
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Connection Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {connections.map((connection, index) => {
            const Icon = connection.icon;
            
            return (
              <motion.div
                key={connection.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <Card className="bg-white/5 backdrop-blur-md border-white/10 hover:bg-white/10 transition-all duration-300">
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center space-x-3">
                        <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${
                          connection.connected 
                            ? `bg-gradient-to-br from-${connection.color}-400 to-${connection.color}-600`
                            : 'bg-white/10'
                        }`}>
                          <Icon className={`h-6 w-6 ${connection.connected ? 'text-white' : 'text-slate-400'}`} />
                        </div>
                        <div>
                          <h3 className="text-white font-medium">{connection.name}</h3>
                          <Badge 
                            variant="outline" 
                            className={getStatusColor(connection.status)}
                          >
                            {connection.status}
                          </Badge>
                        </div>
                      </div>
                      <Button
                        variant={connection.connected ? "destructive" : "default"}
                        size="sm"
                        onClick={() => 
                          connection.connected 
                            ? handleDisconnect(connection.id)
                            : handleConnect(connection.id)
                        }
                        disabled={connection.status === 'connecting'}
                        data-testid={`button-${connection.connected ? 'disconnect' : 'connect'}-${connection.id}`}
                      >
                        {connection.status === 'connecting' ? (
                          <>
                            <motion.div
                              animate={{ rotate: 360 }}
                              transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                              className="w-4 h-4 border-2 border-white border-t-transparent rounded-full mr-2"
                            />
                            Connecting
                          </>
                        ) : connection.connected ? (
                          <>
                            <Zap className="h-4 w-4 mr-2" />
                            Disconnect
                          </>
                        ) : (
                          <>
                            <LinkIcon className="h-4 w-4 mr-2" />
                            Connect
                          </>
                        )}
                      </Button>
                    </div>

                    <p className="text-slate-300 text-sm mb-4 leading-relaxed">
                      {connection.description}
                    </p>

                    {connection.connected && (
                      <div className="space-y-2 text-xs">
                        <div className="flex justify-between text-slate-400">
                          <span>Last Sync:</span>
                          <span className="text-slate-300">{connection.lastSync}</span>
                        </div>
                        <div className="flex justify-between text-slate-400">
                          <span>Data Points:</span>
                          <span className="text-slate-300">{connection.dataPoints?.toLocaleString()}</span>
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </div>

        {/* Privacy Notice */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8 }}
          className="mt-12"
        >
          <Card className="bg-white/5 backdrop-blur-md border-white/10">
            <CardContent className="p-6">
              <div className="flex items-center space-x-3 mb-4">
                <Shield className="h-6 w-6 text-green-400" />
                <h3 className="text-white font-medium">Privacy & Security</h3>
              </div>
              <p className="text-slate-300 leading-relaxed">
                Your data remains completely private and under your control. All integrations use 
                secure OAuth 2.0 protocols, and you can disconnect services at any time. 
                Legado processes your data locally to generate insights while maintaining 
                your privacy and digital autonomy.
              </p>
              <div className="mt-4 flex items-center space-x-4">
                <Button variant="ghost" size="sm" className="text-slate-300 hover:text-white">
                  <Settings className="h-4 w-4 mr-2" />
                  Privacy Settings
                </Button>
                <Button variant="ghost" size="sm" className="text-slate-300 hover:text-white">
                  <Activity className="h-4 w-4 mr-2" />
                  View Data Usage
                </Button>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </main>
    </div>
  );
}
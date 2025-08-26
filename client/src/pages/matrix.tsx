
import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Wifi, 
  WifiOff, 
  Settings, 
  RefreshCw, 
  CheckCircle, 
  AlertTriangle,
  Clock,
  Zap
} from "lucide-react";
import { useConnections } from "@/hooks/use-connections";
import { ConnectionStatus } from "@/components/integrations/connection-status";
import { IntegrationDashboard } from "@/components/integrations/integration-dashboard";

export default function Matrix() {
  const { connections, isLoading, refetchConnections } = useConnections();
  const [selectedIntegration, setSelectedIntegration] = useState<string | null>(null);

  const getStatusIcon = (status: 'connected' | 'disconnected' | 'error' | 'pending') => {
    switch (status) {
      case 'connected':
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'error':
        return <AlertTriangle className="h-4 w-4 text-red-500" />;
      case 'pending':
        return <Clock className="h-4 w-4 text-yellow-500" />;
      default:
        return <WifiOff className="h-4 w-4 text-gray-400" />;
    }
  };

  const getStatusColor = (status: 'connected' | 'disconnected' | 'error' | 'pending') => {
    switch (status) {
      case 'connected':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'error':
        return 'bg-red-100 text-red-800 border-red-200';
      case 'pending':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      default:
        return 'bg-gray-100 text-gray-600 border-gray-200';
    }
  };

  const connectedCount = connections?.filter(c => c.status === 'connected').length || 0;
  const totalCount = connections?.length || 0;

  if (isLoading) {
    return (
      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 pb-24">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/4 mb-4"></div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="h-32 bg-gray-200 rounded"></div>
            ))}
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 pb-24">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center space-x-3">
          <div className="p-2 bg-gradient-to-r from-blue-500 to-purple-500 rounded-lg">
            <Zap className="h-6 w-6 text-white" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Connection Matrix</h1>
            <p className="text-gray-600 mt-1">Manage all your integrations in one place</p>
          </div>
        </div>
        <div className="flex items-center space-x-3">
          <Badge variant="outline" className="text-sm">
            {connectedCount}/{totalCount} Connected
          </Badge>
          <Button
            onClick={refetchConnections}
            variant="outline"
            size="sm"
            className="flex items-center space-x-2"
          >
            <RefreshCw className="h-4 w-4" />
            <span>Refresh</span>
          </Button>
        </div>
      </div>

      {/* Connection Overview */}
      <Card className="mb-8 bg-gradient-to-r from-blue-50 to-purple-50 border-blue-100">
        <CardContent className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">{connectedCount}</div>
              <div className="text-sm text-gray-600">Active Connections</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-purple-600">{totalCount - connectedCount}</div>
              <div className="text-sm text-gray-600">Available Integrations</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">
                {totalCount > 0 ? Math.round((connectedCount / totalCount) * 100) : 0}%
              </div>
              <div className="text-sm text-gray-600">Connection Rate</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Integrations Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
        {connections?.map((connection) => (
          <Card 
            key={connection.id} 
            className={`cursor-pointer transition-all duration-200 hover:shadow-lg ${
              connection.status === 'connected' 
                ? 'ring-2 ring-green-200 bg-green-50' 
                : 'hover:bg-gray-50'
            }`}
            onClick={() => setSelectedIntegration(connection.id)}
          >
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center">
                    {getStatusIcon(connection.status)}
                  </div>
                  <div>
                    <CardTitle className="text-lg">{connection.name}</CardTitle>
                    <p className="text-sm text-gray-600">{connection.description}</p>
                  </div>
                </div>
                <Settings className="h-4 w-4 text-gray-400" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <Badge className={`${getStatusColor(connection.status)} text-xs`}>
                  {connection.status.charAt(0).toUpperCase() + connection.status.slice(1)}
                </Badge>
                {connection.lastSync && (
                  <span className="text-xs text-gray-500">
                    Last sync: {new Date(connection.lastSync).toLocaleDateString()}
                  </span>
                )}
              </div>
              {connection.status === 'connected' && connection.dataCount && (
                <div className="mt-3 text-xs text-gray-600">
                  {connection.dataCount} items synced
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Connection Status Component */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div>
          <h2 className="text-xl font-semibold mb-4">Connection Status</h2>
          <ConnectionStatus />
        </div>
        <div>
          <h2 className="text-xl font-semibold mb-4">Integration Dashboard</h2>
          <IntegrationDashboard />
        </div>
      </div>

      {/* Selected Integration Details */}
      {selectedIntegration && (
        <Card className="mt-8">
          <CardHeader>
            <CardTitle>Integration Details</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {connections?.find(c => c.id === selectedIntegration) && (
                <div>
                  <h3 className="font-medium mb-2">
                    {connections.find(c => c.id === selectedIntegration)?.name}
                  </h3>
                  <p className="text-gray-600 mb-4">
                    {connections.find(c => c.id === selectedIntegration)?.description}
                  </p>
                  <div className="flex space-x-3">
                    <Button size="sm">Configure</Button>
                    <Button variant="outline" size="sm">Test Connection</Button>
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => setSelectedIntegration(null)}
                    >
                      Close
                    </Button>
                  </div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}
    </main>
  );
}

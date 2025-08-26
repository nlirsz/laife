
import { useState, useEffect } from "react";
import { useToast } from "./use-toast";

export interface Connection {
  id: string;
  name: string;
  description: string;
  icon: any;
  connected: boolean;
  category: 'health' | 'social' | 'productivity' | 'entertainment' | 'finance';
  status: 'active' | 'inactive' | 'error' | 'loading';
  lastSync?: Date;
  dataPoints?: number;
  authUrl?: string;
  requiresKey?: boolean;
}

export function useConnections() {
  const [connections, setConnections] = useState<Connection[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  const checkConnectionStatus = async (connectionId: string) => {
    try {
      const response = await fetch(`/api/integrations/${connectionId}/status`);
      const data = await response.json();
      
      if (data.connected) {
        updateConnectionStatus(connectionId, 'active', true);
        return true;
      } else {
        updateConnectionStatus(connectionId, 'inactive', false);
        return false;
      }
    } catch (error) {
      console.error('Error checking connection status:', error);
      updateConnectionStatus(connectionId, 'error', false);
      return false;
    }
  };

  const updateConnectionStatus = (connectionId: string, status: Connection['status'], connected: boolean) => {
    setConnections(prev => 
      prev.map(conn => 
        conn.id === connectionId 
          ? { 
              ...conn, 
              connected,
              status,
              lastSync: connected ? new Date() : undefined
            }
          : conn
      )
    );
  };

  const handleConnect = async (connection: Connection) => {
    updateConnectionStatus(connection.id, 'loading', false);

    if (connection.requiresKey) {
      // Handle Steam API key configuration
      if (connection.id === 'steam') {
        const steamId = prompt('Digite seu Steam ID:');
        const apiKey = prompt('Digite sua Steam API Key:');
        
        if (steamId && apiKey) {
          try {
            const response = await fetch('/api/integrations/steam/configure', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ steamId, apiKey })
            });
            
            if (response.ok) {
              updateConnectionStatus(connection.id, 'active', true);
              toast({
                title: "Steam conectado!",
                description: "Sua conta Steam foi conectada com sucesso.",
              });
            } else {
              throw new Error('Falha ao conectar Steam');
            }
          } catch (error) {
            updateConnectionStatus(connection.id, 'error', false);
            toast({
              title: "Erro ao conectar Steam",
              description: "Verifique suas credenciais e tente novamente.",
              variant: "destructive",
            });
          }
        } else {
          updateConnectionStatus(connection.id, 'inactive', false);
        }
      }
    } else if (connection.authUrl) {
      // Handle OAuth flow
      const width = 500;
      const height = 600;
      const left = window.screenX + (window.outerWidth - width) / 2;
      const top = window.screenY + (window.outerHeight - height) / 2;
      
      const popup = window.open(
        connection.authUrl,
        'oauth',
        `width=${width},height=${height},left=${left},top=${top}`
      );
      
      if (popup) {
        const checkClosed = setInterval(() => {
          if (popup.closed) {
            clearInterval(checkClosed);
            // Check if connection was successful
            setTimeout(() => checkConnectionStatus(connection.id), 1000);
          }
        }, 1000);

        // Listen for messages from the popup
        const messageListener = (event: MessageEvent) => {
          if (event.origin !== window.location.origin) return;
          
          if (event.data.success) {
            updateConnectionStatus(connection.id, 'active', true);
            toast({
              title: "Conectado com sucesso!",
              description: `${connection.name} foi conectado.`,
            });
          } else if (event.data.error) {
            updateConnectionStatus(connection.id, 'error', false);
            toast({
              title: "Erro na conexão",
              description: event.data.error,
              variant: "destructive",
            });
          }
          
          window.removeEventListener('message', messageListener);
        };

        window.addEventListener('message', messageListener);
      } else {
        updateConnectionStatus(connection.id, 'error', false);
        toast({
          title: "Erro ao abrir janela",
          description: "Permita pop-ups para conectar este serviço.",
          variant: "destructive",
        });
      }
    }
  };

  const handleDisconnect = async (connection: Connection) => {
    try {
      const response = await fetch(`/api/integrations/${connection.id}/disconnect`, {
        method: 'POST'
      });
      
      if (response.ok) {
        updateConnectionStatus(connection.id, 'inactive', false);
        toast({
          title: "Desconectado",
          description: `${connection.name} foi desconectado com sucesso.`,
        });
      }
    } catch (error) {
      toast({
        title: "Erro ao desconectar",
        description: "Tente novamente em alguns instantes.",
        variant: "destructive",
      });
    }
  };

  const refreshAllConnections = async () => {
    setLoading(true);
    for (const connection of connections) {
      await checkConnectionStatus(connection.id);
    }
    setLoading(false);
  };

  return {
    connections,
    setConnections,
    loading,
    setLoading,
    handleConnect,
    handleDisconnect,
    checkConnectionStatus,
    refreshAllConnections
  };
}

import { useState, useEffect } from "react";
import { useToast } from "./use-toast";
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'; // Assuming useQueryClient is from @tanstack/react-query

// Mock apiRequest and other dependencies if they are not available in this context
// For demonstration purposes, let's assume these exist
const apiRequest = async (url: string, options?: RequestInit) => {
  // Replace with your actual API request logic
  console.log(`Mock API request to: ${url}`, options);
  // Simulate a successful response
  if (url.endsWith('/disconnect')) {
    return { success: true, message: 'Disconnected successfully' };
  }
  if (url.includes('/status')) {
    return { connected: true, service: url.split('/').slice(-2, -1)[0] };
  }
  return { success: true, data: {} };
};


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
  const queryClient = useQueryClient();

  const connectService = useMutation({
    mutationFn: async (service: string) => {
      return new Promise((resolve, reject) => {
        let authUrl = '';

        switch (service) {
          case 'google':
          case 'google-fit':
          case 'google-calendar':
          case 'youtube':
            authUrl = '/api/auth/google';
            break;
          case 'spotify':
            authUrl = '/api/auth/spotify';
            break;
          case 'steam':
            authUrl = '/api/auth/steam';
            break;
          case 'strava':
            authUrl = '/api/auth/strava';
            break;
          case 'instagram':
            authUrl = '/api/auth/instagram';
            break;
          default:
            return reject(new Error('Serviço não suportado'));
        }

        console.log(`Opening OAuth popup for ${service} at ${authUrl}`);

        // Open popup with specific dimensions for each service
        const popupFeatures = service === 'steam' 
          ? 'width=800,height=600,scrollbars=yes,resizable=yes,menubar=no,toolbar=no,status=no'
          : 'width=600,height=700,scrollbars=yes,resizable=yes,menubar=no,toolbar=no,status=no';

        const popup = window.open(authUrl, `${service}_oauth`, popupFeatures);

        if (!popup) {
          return reject(new Error('Bloqueador de popup ativo. Por favor, permita popups para este site.'));
        }

        const handleMessage = (event: MessageEvent) => {
          console.log(`Received message for ${service}:`, event.data);
          
          // Be more permissive with origin checking for development
          if (event.origin !== window.location.origin && !event.origin.includes('replit.app')) {
            console.log('Ignoring message from origin:', event.origin);
            return;
          }

          // Handle both direct service match and google services
          const isServiceMatch = event.data.service === service || 
            (service.startsWith('google') && event.data.service === 'google') ||
            (service === 'google-fit' && event.data.service === 'google') ||
            (service === 'google-calendar' && event.data.service === 'google') ||
            (service === 'youtube' && event.data.service === 'google');

          if (event.data.success && isServiceMatch) {
            console.log(`${service} authentication successful`);
            popup.close();
            window.removeEventListener('message', handleMessage);
            resolve(event.data);
          } else if (event.data.error && (isServiceMatch || !event.data.service)) {
            console.error(`${service} authentication error:`, event.data.error);
            popup.close();
            window.removeEventListener('message', handleMessage);
            reject(new Error(event.data.error));
          }
        };

        window.addEventListener('message', handleMessage);

        // Check if popup was closed manually
        const checkClosed = setInterval(() => {
          if (popup.closed) {
            clearInterval(checkClosed);
            window.removeEventListener('message', handleMessage);
            console.log(`${service} popup was closed manually`);
            reject(new Error('Conexão foi cancelada pelo usuário'));
          }
        }, 1000);

        // Timeout after 5 minutes
        setTimeout(() => {
          if (!popup.closed) {
            popup.close();
            clearInterval(checkClosed);
            window.removeEventListener('message', handleMessage);
            reject(new Error('Timeout na autenticação. Tente novamente.'));
          }
        }, 300000);
      });
    },
    onSuccess: (data: any) => {
      console.log(`${data.service} conectado com sucesso!`);
      // Invalidate queries to refetch connection status
      queryClient.invalidateQueries({ queryKey: ['connection-status'] });
      queryClient.invalidateQueries({ queryKey: ['/api/integrations'] });
    },
    onError: (error) => {
      console.error('Erro na conexão:', error);
    }
  });

  const disconnectService = useMutation({
    mutationFn: async (service: string) => {
      const response = await apiRequest(`/api/integrations/${service}/disconnect`, {
        method: 'POST'
      });
      return response;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['connection-status'] });
      queryClient.invalidateQueries({ queryKey: ['/api/integrations'] });
    }
  });

  const checkConnectionStatus = (service: string) => {
    return useQuery({
      queryKey: ['connection-status', service],
      queryFn: async () => {
        const response = await apiRequest(`/api/integrations/${service}/status`);
        return response;
      },
      staleTime: 30000, // 30 seconds
    });
  };

  return {
    connectService,
    disconnectService,
    checkConnectionStatus
  };
}
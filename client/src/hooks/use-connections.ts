
import { useState, useEffect } from "react";
import { useToast } from "./use-toast";
import { useMutation, useQueryClient, useQuery } from '@tanstack/react-query';

// Função para fazer chamadas reais à API
const apiRequest = async (url: string, options?: RequestInit) => {
  const token = localStorage.getItem('token');
  
  const response = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
      ...options?.headers,
    },
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({ error: 'Erro desconhecido' }));
    throw new Error(errorData.error || `HTTP ${response.status}`);
  }

  return response.json();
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
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const connectService = useMutation({
    mutationFn: async (service: string) => {
      return new Promise((resolve, reject) => {
        let authUrl = '';

        // Usar rotas de integração específicas para usuários autenticados
        switch (service) {
          case 'google':
          case 'google-fit':
          case 'google-calendar':
          case 'youtube':
            authUrl = '/api/integrations/connect/google';
            break;
          case 'spotify':
            authUrl = '/api/integrations/connect/spotify';
            break;
          case 'steam':
            authUrl = '/api/integrations/connect/steam';
            break;
          case 'strava':
            authUrl = '/api/integrations/connect/strava';
            break;
          case 'instagram':
            authUrl = '/api/integrations/connect/instagram';
            break;
          default:
            return reject(new Error('Serviço não suportado'));
        }

        console.log(`Opening OAuth popup for ${service} at ${authUrl}`);

        // Dimensões otimizadas para cada serviço
        let popupFeatures = 'width=600,height=700,scrollbars=yes,resizable=yes,menubar=no,toolbar=no,status=no,location=no';
        
        if (service === 'steam') {
          popupFeatures = 'width=800,height=600,scrollbars=yes,resizable=yes,menubar=no,toolbar=no,status=no,location=no';
        }

        const popup = window.open(authUrl, `${service}_oauth_${Date.now()}`, popupFeatures);

        if (!popup) {
          toast({
            title: "Bloqueador de Pop-up",
            description: "Por favor, permita pop-ups para este site e tente novamente.",
            variant: "destructive"
          });
          return reject(new Error('Bloqueador de popup ativo. Por favor, permita popups para este site.'));
        }

        // Focar no popup
        popup.focus();

        const handleMessage = (event: MessageEvent) => {
          console.log(`Received message for ${service}:`, event.data);
          
          // Verificar origem - mais permissivo para Replit
          const allowedOrigins = [
            window.location.origin,
            'https://life-flow-nlabz.replit.app',
            'https://replit.app'
          ];
          
          const isValidOrigin = allowedOrigins.some(origin => 
            event.origin === origin || event.origin.includes('replit.app')
          );

          if (!isValidOrigin) {
            console.log('Ignoring message from invalid origin:', event.origin);
            return;
          }

          // Verificar se é mensagem para o serviço correto
          const isServiceMatch = event.data.service === service || 
            (service.startsWith('google') && event.data.service === 'google') ||
            (service === 'google-fit' && event.data.service === 'google') ||
            (service === 'google-calendar' && event.data.service === 'google') ||
            (service === 'youtube' && event.data.service === 'google');

          if (event.data.success && (isServiceMatch || !event.data.service)) {
            console.log(`${service} authentication successful`);
            popup.close();
            window.removeEventListener('message', handleMessage);
            
            toast({
              title: "Conexão Realizada",
              description: event.data.message || `${service} conectado com sucesso!`,
              variant: "default"
            });
            
            resolve(event.data);
          } else if (event.data.error) {
            console.error(`${service} authentication error:`, event.data.error);
            popup.close();
            window.removeEventListener('message', handleMessage);
            
            toast({
              title: "Erro na Conexão",
              description: event.data.error,
              variant: "destructive"
            });
            
            reject(new Error(event.data.error));
          }
        };

        window.addEventListener('message', handleMessage);

        // Verificar se popup foi fechado manualmente
        const checkClosed = setInterval(() => {
          if (popup.closed) {
            clearInterval(checkClosed);
            window.removeEventListener('message', handleMessage);
            console.log(`${service} popup was closed manually`);
            
            toast({
              title: "Conexão Cancelada",
              description: "A janela de autenticação foi fechada.",
              variant: "default"
            });
            
            reject(new Error('Conexão foi cancelada pelo usuário'));
          }
        }, 1000);

        // Timeout após 5 minutos
        setTimeout(() => {
          if (!popup.closed) {
            popup.close();
            clearInterval(checkClosed);
            window.removeEventListener('message', handleMessage);
            
            toast({
              title: "Timeout",
              description: "A autenticação demorou muito. Tente novamente.",
              variant: "destructive"
            });
            
            reject(new Error('Timeout na autenticação. Tente novamente.'));
          }
        }, 300000);
      });
    },
    onSuccess: (data: any) => {
      console.log(`${data.service || 'Serviço'} conectado com sucesso!`);
      // Invalidar queries para recarregar status das conexões
      queryClient.invalidateQueries({ queryKey: ['connection-status'] });
      queryClient.invalidateQueries({ queryKey: ['integrations'] });
    },
    onError: (error) => {
      console.error('Erro na conexão:', error);
      toast({
        title: "Erro na Conexão",
        description: error.message,
        variant: "destructive"
      });
    }
  });

  const disconnectService = useMutation({
    mutationFn: async (service: string) => {
      const response = await apiRequest(`/api/integrations/${service}/disconnect`, {
        method: 'POST'
      });
      return response;
    },
    onSuccess: (data, service) => {
      queryClient.invalidateQueries({ queryKey: ['connection-status'] });
      queryClient.invalidateQueries({ queryKey: ['integrations'] });
      
      toast({
        title: "Desconectado",
        description: `${service} desconectado com sucesso!`,
        variant: "default"
      });
    },
    onError: (error) => {
      toast({
        title: "Erro ao Desconectar",
        description: error.message,
        variant: "destructive"
      });
    }
  });

  const checkConnectionStatus = (service: string) => {
    return useQuery({
      queryKey: ['connection-status', service],
      queryFn: async () => {
        try {
          const response = await apiRequest(`/api/integrations/${service}/status`);
          return response;
        } catch (error) {
          console.error(`Error checking ${service} status:`, error);
          return { connected: false, service };
        }
      },
      staleTime: 30000, // 30 seconds
      retry: 2,
    });
  };

  return {
    connectService,
    disconnectService,
    checkConnectionStatus
  };
}

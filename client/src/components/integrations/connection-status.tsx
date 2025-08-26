
import { Badge } from "@/components/ui/badge";
import { CheckCircle, XCircle, AlertCircle, Loader2 } from "lucide-react";

interface ConnectionStatusProps {
  status: 'active' | 'inactive' | 'error' | 'loading';
  className?: string;
}

export function ConnectionStatus({ status, className = "" }: ConnectionStatusProps) {
  const statusConfig = {
    active: {
      label: 'Conectado',
      icon: CheckCircle,
      variant: 'default' as const,
      className: 'bg-green-100 text-green-800 border-green-200'
    },
    inactive: {
      label: 'Desconectado',
      icon: AlertCircle,
      variant: 'secondary' as const,
      className: 'bg-gray-100 text-gray-800 border-gray-200'
    },
    error: {
      label: 'Erro',
      icon: XCircle,
      variant: 'destructive' as const,
      className: 'bg-red-100 text-red-800 border-red-200'
    },
    loading: {
      label: 'Conectando...',
      icon: Loader2,
      variant: 'secondary' as const,
      className: 'bg-blue-100 text-blue-800 border-blue-200'
    }
  };

  const config = statusConfig[status];
  const Icon = config.icon;

  return (
    <Badge 
      variant={config.variant}
      className={`text-xs flex items-center gap-1 ${config.className} ${className}`}
    >
      <Icon className={`h-3 w-3 ${status === 'loading' ? 'animate-spin' : ''}`} />
      {config.label}
    </Badge>
  );
}

export default ConnectionStatus;

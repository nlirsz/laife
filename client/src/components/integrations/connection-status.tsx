import { Badge } from "@/components/ui/badge";
import { CheckCircle, XCircle, AlertCircle, Loader2 } from "lucide-react";

interface ConnectionStatusProps {
  status: 'active' | 'inactive' | 'error' | 'loading';
  className?: string;
}

export default function ConnectionStatus({ status, className = "" }: ConnectionStatusProps) {
  const statusConfig = {
    active: {
      label: 'Conectado',
      icon: CheckCircle,
      variant: 'default' as const,
      className: 'bg-green-50 text-green-700 border-green-300 dark:bg-green-950 dark:text-green-300 dark:border-green-700'
    },
    inactive: {
      label: 'Desconectado',
      icon: AlertCircle,
      variant: 'secondary' as const,
      className: 'bg-gray-50 text-gray-700 border-gray-300 dark:bg-gray-950 dark:text-gray-300 dark:border-gray-700'
    },
    error: {
      label: 'Erro',
      icon: XCircle,
      variant: 'destructive' as const,
      className: 'bg-red-50 text-red-700 border-red-300 dark:bg-red-950 dark:text-red-300 dark:border-red-700'
    },
    loading: {
      label: 'Conectando...',
      icon: Loader2,
      variant: 'secondary' as const,
      className: 'bg-blue-50 text-blue-700 border-blue-300 dark:bg-blue-950 dark:text-blue-300 dark:border-blue-700'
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
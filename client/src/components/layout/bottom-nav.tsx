import { Link, useLocation } from "wouter";
import { BarChart3, FileText, Network, Brain, User } from "lucide-react";

export default function BottomNav() {
  const [location] = useLocation();

  const navItems = [
    { 
      href: "/", 
      icon: BarChart3, 
      label: "Painel",
      testId: "nav-dashboard"
    },
    { 
      href: "/terminal", 
      icon: FileText, 
      label: "Registro",
      testId: "nav-journal"
    },
    { 
      href: "/matrix", 
      icon: Network, 
      label: "Conexões",
      testId: "nav-connections"
    },
    { 
      href: "/processor", 
      icon: Brain, 
      label: "Insights",
      testId: "nav-insights"
    },
    { 
      href: "/profile", 
      icon: User, 
      label: "Perfil",
      testId: "nav-profile"
    },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white/95 dark:bg-gray-900/95 backdrop-blur-md border-t border-gray-200 dark:border-gray-800 z-40">
      <div className="max-w-md mx-auto">
        <div className="flex justify-around items-center py-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location === item.href;
            
            return (
              <Link
                key={item.href}
                href={item.href}
                className="flex flex-col items-center p-2 min-w-0 flex-1"
                data-testid={item.testId}
              >
                <div className={`p-2 rounded-lg transition-colors duration-200 ${
                  isActive 
                    ? "bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400" 
                    : "text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white"
                }`}>
                  <Icon className="h-5 w-5" />
                </div>
                <span className={`text-xs mt-1 ${
                  isActive ? "text-blue-600 dark:text-blue-400 font-medium" : "text-gray-600 dark:text-gray-400"
                }`}>
                  {item.label}
                </span>
              </Link>
            );
          })}
        </div>
      </div>
    </nav>
  );
}

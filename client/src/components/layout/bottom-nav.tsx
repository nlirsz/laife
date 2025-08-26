import { Link, useLocation } from "wouter";
import { Activity, Terminal, Network, Brain, User } from "lucide-react";

export default function BottomNav() {
  const [location] = useLocation();

  const navItems = [
    { 
      href: "/", 
      icon: Activity, 
      label: "Mainframe",
      testId: "nav-mainframe"
    },
    { 
      href: "/terminal", 
      icon: Terminal, 
      label: "Terminal",
      testId: "nav-terminal"
    },
    { 
      href: "/matrix", 
      icon: Network, 
      label: "Matrix",
      testId: "nav-matrix"
    },
    { 
      href: "/processor", 
      icon: Brain, 
      label: "Processor",
      testId: "nav-processor"
    },
    { 
      href: "/profile", 
      icon: User, 
      label: "Profile",
      testId: "nav-profile"
    },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-black/95 backdrop-blur-md border-t border-green-400/20 z-40">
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
                <div className={`p-2 rounded-sm transition-colors duration-200 ${
                  isActive 
                    ? "bg-green-400/20 text-green-400" 
                    : "text-gray-500 hover:text-green-400"
                }`}>
                  <Icon className="h-5 w-5" />
                </div>
                <span className={`text-xs mt-1 font-mono ${
                  isActive ? "text-green-400 font-medium" : "text-gray-500"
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

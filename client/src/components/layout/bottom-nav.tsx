import { Link, useLocation } from "wouter";
import { Stars, Scroll, Network, Clock, User } from "lucide-react";

export default function BottomNav() {
  const [location] = useLocation();

  const navItems = [
    { 
      href: "/", 
      icon: Stars, 
      label: "Constellation",
      testId: "nav-constellation"
    },
    { 
      href: "/lifeline", 
      icon: Scroll, 
      label: "Life Line",
      testId: "nav-lifeline"
    },
    { 
      href: "/matrix", 
      icon: Network, 
      label: "Matrix",
      testId: "nav-matrix"
    },
    { 
      href: "/capsules", 
      icon: Clock, 
      label: "Capsules",
      testId: "nav-capsules"
    },
    { 
      href: "/profile", 
      icon: User, 
      label: "Profile",
      testId: "nav-profile"
    },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-slate-900/95 backdrop-blur-md border-t border-white/10 z-40">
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
                    ? "bg-purple-500/20 text-purple-300" 
                    : "text-slate-400 hover:text-slate-300"
                }`}>
                  <Icon className="h-5 w-5" />
                </div>
                <span className={`text-xs mt-1 ${
                  isActive ? "text-purple-300 font-medium" : "text-slate-400"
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

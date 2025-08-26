import { Link, useLocation } from "wouter";
import { Home, Target, PenTool, Lightbulb, User } from "lucide-react";

export default function BottomNav() {
  const [location] = useLocation();

  const navItems = [
    { 
      href: "/", 
      icon: Home, 
      label: "Dashboard",
      testId: "nav-dashboard"
    },
    { 
      href: "/goals", 
      icon: Target, 
      label: "Goals",
      testId: "nav-goals"
    },
    { 
      href: "/journal", 
      icon: PenTool, 
      label: "Journal",
      testId: "nav-journal"
    },
    { 
      href: "/insights", 
      icon: Lightbulb, 
      label: "Insights",
      testId: "nav-insights"
    },
    { 
      href: "/profile", 
      icon: User, 
      label: "Profile",
      testId: "nav-profile"
    },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white/95 backdrop-blur-md border-t border-slate-200 z-40">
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
                    ? "bg-primary-100 text-primary-600" 
                    : "text-slate-500 hover:text-slate-700"
                }`}>
                  <Icon className="h-5 w-5" />
                </div>
                <span className={`text-xs mt-1 ${
                  isActive ? "text-primary-600 font-medium" : "text-slate-500"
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

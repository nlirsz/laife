import { Link, useLocation } from "wouter";
import { Bell, Settings, Stars } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useQuery } from "@tanstack/react-query";
import { User } from "@shared/schema";

export default function Navigation() {
  const [location] = useLocation();
  const { data: user } = useQuery<User>({
    queryKey: ["/api/user"],
  });

  return (
    <nav className="bg-slate-900/80 backdrop-blur-md border-b border-white/10 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <Link href="/" className="flex items-center space-x-3" data-testid="link-home">
            <div className="w-8 h-8 bg-gradient-to-r from-purple-600 via-blue-600 to-indigo-600 rounded-full flex items-center justify-center shadow-lg">
              <Stars className="h-4 w-4 text-white" />
            </div>
            <h1 className="text-xl font-semibold text-white tracking-tight">Legado</h1>
          </Link>
          
          <div className="flex items-center space-x-4">
            <Button variant="ghost" size="sm" data-testid="button-notifications" className="text-slate-300 hover:text-white">
              <Bell className="h-5 w-5" />
            </Button>
            <Button variant="ghost" size="sm" data-testid="button-settings" className="text-slate-300 hover:text-white">
              <Settings className="h-5 w-5" />
            </Button>
            <Link href="/profile" data-testid="link-profile">
              <Avatar className="h-8 w-8 cursor-pointer">
                <AvatarFallback className="bg-gradient-to-r from-purple-500 to-pink-500 text-white text-sm">
                  {user?.name?.charAt(0).toUpperCase() || "U"}
                </AvatarFallback>
              </Avatar>
            </Link>
          </div>
        </div>
      </div>
    </nav>
  );
}

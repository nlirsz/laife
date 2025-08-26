import { Link, useLocation } from "wouter";
import { Bell, Settings, Cpu } from "lucide-react";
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
    <nav className="bg-black/90 backdrop-blur-md border-b border-green-400/20 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <Link href="/" className="flex items-center space-x-3" data-testid="link-home">
            <div className="w-8 h-8 bg-gradient-to-r from-cyan-500 via-green-400 to-lime-400 rounded-sm flex items-center justify-center shadow-lg">
              <Cpu className="h-4 w-4 text-black" />
            </div>
            <h1 className="text-xl font-bold text-green-400 tracking-wider font-mono">EU.OS</h1>
          </Link>
          
          <div className="flex items-center space-x-4">
            <Button variant="ghost" size="sm" data-testid="button-notifications" className="text-gray-400 hover:text-green-400">
              <Bell className="h-5 w-5" />
            </Button>
            <Button variant="ghost" size="sm" data-testid="button-settings" className="text-gray-400 hover:text-green-400">
              <Settings className="h-5 w-5" />
            </Button>
            <Link href="/profile" data-testid="link-profile">
              <Avatar className="h-8 w-8 cursor-pointer">
                <AvatarFallback className="bg-gradient-to-r from-green-500 to-cyan-500 text-black text-sm font-mono">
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

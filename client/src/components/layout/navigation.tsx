import { Link, useLocation } from "wouter";
import { Bell, Settings, Sprout } from "lucide-react";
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
    <nav className="bg-white/80 backdrop-blur-md border-b border-slate-200/60 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <Link href="/" className="flex items-center space-x-3" data-testid="link-home">
            <div className="w-8 h-8 bg-gradient-to-r from-primary-500 to-purple-500 rounded-lg flex items-center justify-center">
              <Sprout className="h-4 w-4 text-white" />
            </div>
            <h1 className="text-xl font-semibold text-slate-800">Life</h1>
          </Link>
          
          <div className="flex items-center space-x-4">
            <Button variant="ghost" size="sm" data-testid="button-notifications">
              <Bell className="h-5 w-5 text-slate-600" />
            </Button>
            <Button variant="ghost" size="sm" data-testid="button-settings">
              <Settings className="h-5 w-5 text-slate-600" />
            </Button>
            <Link href="/profile" data-testid="link-profile">
              <Avatar className="h-8 w-8 cursor-pointer">
                <AvatarFallback className="bg-gradient-to-r from-success-400 to-primary-400 text-white text-sm">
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

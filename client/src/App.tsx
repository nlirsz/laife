import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import Mainframe from "@/pages/mainframe";
import Terminal from "@/pages/terminal";
import Matrix from "@/pages/matrix";
import Processor from "@/pages/processor";
import Profile from "@/pages/profile";
import Navigation from "@/components/layout/navigation";
import BottomNav from "@/components/layout/bottom-nav";

function Router() {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <Navigation />
      <Switch>
        <Route path="/" component={Mainframe} />
        <Route path="/terminal" component={Terminal} />
        <Route path="/matrix" component={Matrix} />
        <Route path="/processor" component={Processor} />
        <Route path="/profile" component={Profile} />
        <Route component={NotFound} />
      </Switch>
      <BottomNav />
    </div>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;

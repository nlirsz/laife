import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import Constellation from "@/pages/constellation";
import LifeLine from "@/pages/lifeline";
import Matrix from "@/pages/matrix";
import Capsules from "@/pages/capsules";
import Profile from "@/pages/profile";
import Navigation from "@/components/layout/navigation";
import BottomNav from "@/components/layout/bottom-nav";

function Router() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-indigo-900">
      <Navigation />
      <Switch>
        <Route path="/" component={Constellation} />
        <Route path="/lifeline" component={LifeLine} />
        <Route path="/matrix" component={Matrix} />
        <Route path="/capsules" component={Capsules} />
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

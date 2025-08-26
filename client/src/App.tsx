import { Switch, Route, useLocation } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import Navigation from "./components/layout/navigation";
import BottomNav from "./components/layout/bottom-nav";
import NotFoundPage from "./pages/not-found";
import { useQuery } from "@tanstack/react-query";

// Pages
import Dashboard from "./pages/dashboard";
import Goals from "./pages/goals";
import Journal from "./pages/journal";
import Insights from "./pages/insights";
import Profile from "./pages/profile";
import Terminal from "./pages/terminal";
import Matrix from "./pages/matrix";
import Mainframe from "./pages/mainframe";
import Processor from "./pages/processor";
import Constellation from "./pages/constellation";
import Lifeline from "./pages/lifeline";
import Capsules from "./pages/capsules";
import Social from "./pages/social";
import Login from "./pages/login";

function AuthenticatedApp() {
  const [location] = useLocation();
  const showNavigation = !location.includes('/mainframe');

  return (
    <>
      {showNavigation && <Navigation />}
      <main className={showNavigation ? "pb-16 md:pb-0" : ""}>
        <Switch>
          <Route path="/" component={Dashboard} />
          <Route path="/dashboard" component={Dashboard} />
          <Route path="/goals" component={Goals} />
          <Route path="/journal" component={Journal} />
          <Route path="/insights" component={Insights} />
          <Route path="/profile" component={Profile} />
          <Route path="/terminal" component={Terminal} />
          <Route path="/matrix" component={Matrix} />
          <Route path="/mainframe" component={Mainframe} />
          <Route path="/processor" component={Processor} />
          <Route path="/constellation" component={Constellation} />
          <Route path="/lifeline" component={Lifeline} />
          <Route path="/capsules" component={Capsules} />
          <Route path="/social" component={Social} />
          <Route component={NotFoundPage} />
        </Switch>
      </main>
      {showNavigation && <BottomNav />}
    </>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <div className="min-h-screen bg-background">
        <Switch>
          <Route path="/login" component={Login} />
          <Route>
            <AuthWrapper />
          </Route>
        </Switch>
        <Toaster />
      </div>
    </QueryClientProvider>
  );
}

function AuthWrapper() {
  // Check for stored token first
  const token = localStorage.getItem('token');
  const storedUser = localStorage.getItem('user');

  // If we have a valid token and user data, show authenticated app
  if (token && storedUser) {
    try {
      const parsedUser = JSON.parse(storedUser);
      // Basic token validation - check if it's not expired
      const tokenPayload = JSON.parse(atob(token.split('.')[1]));
      const currentTime = Math.floor(Date.now() / 1000);
      
      if (tokenPayload.exp && tokenPayload.exp > currentTime) {
        return <AuthenticatedApp />;
      } else {
        // Token expired, clear storage
        localStorage.removeItem('token');
        localStorage.removeItem('user');
      }
    } catch {
      // Invalid data, clear storage
      localStorage.removeItem('token');
      localStorage.removeItem('user');
    }
  }

  return <Login />;
}

export default App;
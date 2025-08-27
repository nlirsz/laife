import { Switch, Route, useLocation } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import Navigation from "./components/layout/navigation";
import { Dock } from "@/components/ui/dock";
import { LightRays } from "@/components/backgrounds/light-rays";
import NotFoundPage from "./pages/not-found";
import { useQuery } from "@tanstack/react-query";
import { 
  Home, 
  Target, 
  BookOpen, 
  Lightbulb, 
  User, 
  Terminal as TerminalIcon,
  Grid3X3,
  Image
} from "lucide-react";

// Pages
import Dashboard from "./pages/dashboard";
import Goals from "./pages/goals";
import Journal from "./pages/journal";
import Insights from "./pages/insights";
import Profile from "./pages/profile";
import PrivacyPolicy from "./pages/privacy-policy";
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
  const [location, navigate] = useLocation();
  const showNavigation = !location.includes('/mainframe');

  const dockItems = [
    {
      icon: <Home />,
      label: "Dashboard",
      onClick: () => navigate("/"),
      active: location === "/" || location === "/dashboard"
    },
    {
      icon: <Target />,
      label: "Metas",
      onClick: () => navigate("/goals"),
      active: location === "/goals"
    },
    {
      icon: <BookOpen />,
      label: "Diário",
      onClick: () => navigate("/journal"),
      active: location === "/journal"
    },
    {
      icon: <Image />,
      label: "Social",
      onClick: () => navigate("/social"),
      active: location === "/social"
    },
    {
      icon: <Lightbulb />,
      label: "Insights",
      onClick: () => navigate("/insights"),
      active: location === "/insights"
    },
    {
      icon: <User />,
      label: "Perfil",
      onClick: () => navigate("/profile"),
      active: location === "/profile"
    },
    {
      icon: <TerminalIcon />,
      label: "Terminal",
      onClick: () => navigate("/terminal"),
      active: location === "/terminal"
    },
    {
      icon: <Grid3X3 />,
      label: "Matrix",
      onClick: () => navigate("/matrix"),
      active: location === "/matrix"
    }
  ];

  return (
    <LightRays 
      raysOrigin="top-center"
      raysColor="#6366f1"
      raysSpeed={0.5}
      lightSpread={0.8}
      rayLength={2}
      fadeDistance={0.8}
      saturation={0.6}
      className="min-h-screen"
    >
      {showNavigation && <Navigation />}
      <main className={showNavigation ? "pb-24 md:pb-32" : ""}>
        <Switch>
          <Route path="/" component={Dashboard} />
          <Route path="/dashboard" component={Dashboard} />
          <Route path="/goals" component={Goals} />
          <Route path="/journal" component={Journal} />
          <Route path="/insights" component={Insights} />
          <Route path="/profile" component={Profile} />
          <Route path="/privacy-policy" component={<PrivacyPolicy />} />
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
      {showNavigation && (
        <div className="fixed bottom-4 left-0 right-0 z-50">
          <Dock items={dockItems} className="z-50" />
        </div>
      )}
    </LightRays>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <div className="min-h-screen bg-black text-white overflow-hidden dark">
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
      if (token.split('.').length === 3) {
        const tokenPayload = JSON.parse(atob(token.split('.')[1]));
        const currentTime = Math.floor(Date.now() / 1000);

        if (tokenPayload.exp && tokenPayload.exp > currentTime && tokenPayload.userId) {
          return <AuthenticatedApp />;
        } else {
          // Token expired or invalid, clear storage
          console.log('Token expired or invalid, clearing storage');
          localStorage.removeItem('token');
          localStorage.removeItem('user');
        }
      } else {
        // Invalid token format
        console.log('Invalid token format, clearing storage');
        localStorage.removeItem('token');
        localStorage.removeItem('user');
      }
    } catch (error) {
      // Invalid data, clear storage
      console.error('Error parsing stored data:', error);
      localStorage.removeItem('token');
      localStorage.removeItem('user');
    }
  }

  return <Login />;
}

export default App;
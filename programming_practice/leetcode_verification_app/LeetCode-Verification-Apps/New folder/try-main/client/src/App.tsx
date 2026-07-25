import { Switch, Route, Router, useLocation } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import Dashboard from "@/pages/Dashboard";
import DataSets from "@/pages/DataSets";
import Visualizations from "@/pages/Visualizations";
import Insights from "@/pages/Insights";
import DataChat from "@/pages/DataChat";
import Auth from "@/pages/Auth";
import { AuthProvider } from "@/hooks/useAuth";
import Sidebar from "@/components/layout/Sidebar";
import TopNavBar from "@/components/layout/TopNavBar";

function AppContent() {
  const [location] = useLocation();
  
  // Check if we're on the auth page
  const isAuthPage = location === "/auth" || location === "/auth/login" || location === "/auth/register";
  
  // If we're on the auth page, don't render the sidebar and navbar
  if (isAuthPage) {
    return (
      <Switch>
        <Route path="/auth" component={Auth} />
        <Route path="/auth/login" component={Auth} />
        <Route path="/auth/register" component={Auth} />
        <Route component={NotFound} />
      </Switch>
    );
  }

  // For all other pages, render the sidebar and navbar
  return (
    <div className="min-h-screen flex flex-col md:flex-row">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <TopNavBar />
        <Switch>
          <Route path="/" component={Dashboard} />
          <Route path="/datasets" component={DataSets} />
          <Route path="/visualizations" component={Visualizations} />
          <Route path="/insights" component={Insights} />
          <Route path="/datachat" component={DataChat} />
          <Route component={NotFound} />
        </Switch>
      </div>
    </div>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <TooltipProvider>
          <Toaster />
          <Router>
            <AppContent />
          </Router>
        </TooltipProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;

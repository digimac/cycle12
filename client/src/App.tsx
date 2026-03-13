import { Switch, Route } from "wouter";
import { useHashLocation } from "wouter/use-hash-location";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "./lib/queryClient";
import { Toaster } from "@/components/ui/toaster";
import Dashboard from "@/pages/Dashboard";
import RolesPage from "@/pages/RolesPage";
import RoleDetail from "@/pages/RoleDetail";
import MembersPage from "@/pages/MembersPage";
import HandoffsPage from "@/pages/HandoffsPage";
import TemplatesPage from "@/pages/TemplatesPage";
import NotFound from "@/pages/not-found";
import Sidebar from "@/components/Sidebar";
import { useState, useEffect } from "react";

function App() {
  const [dark, setDark] = useState(() => window.matchMedia("(prefers-color-scheme: dark)").matches);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
  }, [dark]);

  return (
    <QueryClientProvider client={queryClient}>
      <div className="flex min-h-screen bg-background">
        <Sidebar dark={dark} onToggleDark={() => setDark(d => !d)} />
        <main className="flex-1 min-w-0 overflow-auto">
          <Switch hook={useHashLocation}>
            <Route path="/" component={Dashboard} />
            <Route path="/roles" component={RolesPage} />
            <Route path="/roles/:id" component={RoleDetail} />
            <Route path="/members" component={MembersPage} />
            <Route path="/handoffs" component={HandoffsPage} />
            <Route path="/templates" component={TemplatesPage} />
            <Route component={NotFound} />
          </Switch>
        </main>
      </div>
      <Toaster />
    </QueryClientProvider>
  );
}

export default App;

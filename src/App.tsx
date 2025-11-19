import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Landing from "./pages/Landing";
import Auth from "./pages/Auth";
import TenantDashboard from "./pages/tenant/TenantDashboard";
import TenantMessages from "./pages/tenant/TenantMessages";
import TenantMaintenance from "./pages/tenant/TenantMaintenance";
import TenantPayments from "./pages/tenant/TenantPayments";
import LandlordDashboard from "./pages/landlord/LandlordDashboard";
import LandlordProperties from "./pages/landlord/LandlordProperties";
import LandlordMessages from "./pages/landlord/LandlordMessages";
import LandlordMaintenance from "./pages/landlord/LandlordMaintenance";
import LandlordPayments from "./pages/landlord/LandlordPayments";
import Profile from "./pages/Profile";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/auth" element={<Auth />} />
          
          {/* Tenant Routes */}
          <Route path="/tenant/dashboard" element={<TenantDashboard />} />
          <Route path="/tenant/messages" element={<TenantMessages />} />
          <Route path="/tenant/maintenance" element={<TenantMaintenance />} />
          <Route path="/tenant/payments" element={<TenantPayments />} />
          
          {/* Landlord Routes */}
          <Route path="/landlord/dashboard" element={<LandlordDashboard />} />
          <Route path="/landlord/properties" element={<LandlordProperties />} />
          <Route path="/landlord/messages" element={<LandlordMessages />} />
          <Route path="/landlord/maintenance" element={<LandlordMaintenance />} />
          <Route path="/landlord/payments" element={<LandlordPayments />} />
          
          {/* Shared Routes */}
          <Route path="/profile" element={<Profile />} />
          
          {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;

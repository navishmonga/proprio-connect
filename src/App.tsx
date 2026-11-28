import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { useSelector } from "react-redux";
import type { RootState } from "@/store";
import Landing from "./pages/Landing";
import Auth from "./pages/Auth";
import OwnerDashboard from "./pages/owner/OwnerDashboard";
import ManagerDashboard from "./pages/manager/ManagerDashboard";
import PropertyManagement from "./pages/properties/PropertyManagement";
import TenantManagement from "./pages/tenants/TenantManagement";
import PaymentsView from "./pages/payments/PaymentsView";
import MaintenanceView from "./pages/maintenance/MaintenanceView";
import ReportsView from "./pages/reports/ReportsView";
import TenantDashboard from "./pages/tenant/TenantDashboard";
import TenantMaintenance from "./pages/tenant/TenantMaintenance";
import TenantPayments from "./pages/tenant/TenantPayments";
import Profile from "./pages/Profile";
import NotFound from "./pages/NotFound";

// FE-04 fix: configure QueryClient with sensible defaults (no redundant retries on errors)
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      retry: 1,
      refetchOnWindowFocus: false,
    },
    mutations: {
      retry: 0,
    },
  },
});

// FE-02 fix: ProtectedRoute component that redirects unauthenticated users to /auth
function ProtectedRoute({ children }: { children: React.ReactNode }) {
  // Check Redux store first, then fall back to localStorage for page-refresh cases
  const isAuthenticated = useSelector((state: RootState) => state.auth.isAuthenticated);
  const hasToken = Boolean(localStorage.getItem("auth_token"));

  if (!isAuthenticated && !hasToken) {
    return <Navigate to="/auth" replace />;
  }
  return <>{children}</>;
}

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/auth" element={<Auth />} />

          {/* Owner & Manager Operations Routes — protected */}
          <Route path="/owner/dashboard" element={<ProtectedRoute><OwnerDashboard /></ProtectedRoute>} />
          <Route path="/manager/dashboard" element={<ProtectedRoute><ManagerDashboard /></ProtectedRoute>} />
          <Route path="/properties" element={<ProtectedRoute><PropertyManagement /></ProtectedRoute>} />
          <Route path="/tenants" element={<ProtectedRoute><TenantManagement /></ProtectedRoute>} />
          <Route path="/payments" element={<ProtectedRoute><PaymentsView /></ProtectedRoute>} />
          <Route path="/maintenance" element={<ProtectedRoute><MaintenanceView /></ProtectedRoute>} />
          <Route path="/reports" element={<ProtectedRoute><ReportsView /></ProtectedRoute>} />

          {/* Tenant Routes — protected */}
          <Route path="/tenant/dashboard" element={<ProtectedRoute><TenantDashboard /></ProtectedRoute>} />
          <Route path="/tenant/payments" element={<ProtectedRoute><TenantPayments /></ProtectedRoute>} />
          <Route path="/tenant/maintenance" element={<ProtectedRoute><TenantMaintenance /></ProtectedRoute>} />

          {/* Shared Profile & Settings — protected */}
          <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />

          {/* Legacy redirects */}
          <Route path="/landlord/dashboard" element={<Navigate to="/owner/dashboard" replace />} />
          <Route path="/landlord/properties" element={<Navigate to="/properties" replace />} />
          <Route path="/landlord/maintenance" element={<Navigate to="/maintenance" replace />} />
          <Route path="/landlord/payments" element={<Navigate to="/payments" replace />} />
          <Route path="/tenant/messages" element={<Navigate to="/tenant/dashboard" replace />} />
          <Route path="/landlord/messages" element={<Navigate to="/owner/dashboard" replace />} />

          {/* Catch-all */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;

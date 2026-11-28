import { useEffect, useState } from "react";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { Sidebar } from "./Sidebar";
import { Header } from "./Header";
import { apiClient, getCachedUser } from "@/lib/apiClient";
import type { User } from "@/types";

interface DashboardLayoutProps {
  children: React.ReactNode;
}

export function DashboardLayout({ children }: DashboardLayoutProps) {
  const [currentUser, setCurrentUser] = useState<User | null>(() => getCachedUser());

  useEffect(() => {
    apiClient.auth
      .me()
      .then((user) => setCurrentUser(user))
      .catch(() => null);
  }, []);

  const role = currentUser?.role || "owner";

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full bg-background text-foreground">
        <Sidebar userRole={role} />
        <div className="flex-1 flex flex-col min-w-0">
          <Header
            userRole={role}
            userName={currentUser?.name}
            currentOrgId={currentUser?.currentOrganizationId}
            currentUser={currentUser}
          />
          <main className="flex-1 p-4 md:p-6 lg:p-8 max-w-7xl w-full mx-auto">
            <div className="mb-4 md:hidden">
              <SidebarTrigger />
            </div>
            {children}
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}

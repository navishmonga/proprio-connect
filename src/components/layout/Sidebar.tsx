import { Home, MessageSquare, Wrench, DollarSign, Building2, Settings } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import {
  Sidebar as ShadcnSidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarFooter,
  SidebarRail,
} from "@/components/ui/sidebar";

interface AppSidebarProps {
  userRole: "landlord" | "tenant";
}

const tenantNavItems = [
  { icon: Home, label: "Dashboard", path: "/tenant/dashboard" },
  { icon: MessageSquare, label: "Messages", path: "/tenant/messages" },
  { icon: Wrench, label: "Maintenance", path: "/tenant/maintenance" },
  { icon: DollarSign, label: "Payments", path: "/tenant/payments" },
];

const landlordNavItems = [
  { icon: Home, label: "Dashboard", path: "/landlord/dashboard" },
  { icon: Building2, label: "Properties", path: "/landlord/properties" },
  { icon: MessageSquare, label: "Messages", path: "/landlord/messages" },
  { icon: Wrench, label: "Maintenance", path: "/landlord/maintenance" },
  { icon: DollarSign, label: "Payments", path: "/landlord/payments" },
];

// Keep the old export for backward compatibility
export function Sidebar({ userRole }: AppSidebarProps) {
  return <AppSidebar userRole={userRole} />;
}

function AppSidebar({ userRole }: AppSidebarProps) {
  const location = useLocation();
  const navItems = userRole === "tenant" ? tenantNavItems : landlordNavItems;

  return (
    <ShadcnSidebar>
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg" asChild>
              <Link to={userRole === "tenant" ? "/tenant/dashboard" : "/landlord/dashboard"}>
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
                  <span className="text-sm font-bold text-primary-foreground">PT</span>
                </div>
                <div className="flex flex-col gap-0.5 leading-none">
                  <span className="font-semibold">PropTech</span>
                  <span className="text-xs text-muted-foreground capitalize">{userRole}</span>
                </div>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Navigation</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = location.pathname === item.path;
                return (
                  <SidebarMenuItem key={item.path}>
                    <SidebarMenuButton asChild isActive={isActive}>
                      <Link to={item.path}>
                        <Icon />
                        <span>{item.label}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton asChild isActive={location.pathname === "/profile"}>
              <Link to="/profile">
                <Settings />
                <span>Settings</span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
      <SidebarRail />
    </ShadcnSidebar>
  );
}

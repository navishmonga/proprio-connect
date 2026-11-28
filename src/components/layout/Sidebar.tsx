import {
  Home,
  Wrench,
  DollarSign,
  Building2,
  Users,
  BarChart3,
  Settings,
} from "lucide-react";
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
  userRole?: string;
}

const ownerNavItems = [
  { icon: Home, label: "Owner Dashboard", path: "/owner/dashboard" },
  { icon: Building2, label: "Properties & Units", path: "/properties" },
  { icon: Users, label: "Tenants & Leases", path: "/tenants" },
  { icon: DollarSign, label: "Rent & Payments", path: "/payments" },
  { icon: Wrench, label: "Maintenance", path: "/maintenance" },
  { icon: BarChart3, label: "Reports & Analytics", path: "/reports" },
];

const managerNavItems = [
  { icon: Home, label: "Manager Dashboard", path: "/manager/dashboard" },
  { icon: Building2, label: "Properties & Units", path: "/properties" },
  { icon: Users, label: "Tenants & Leases", path: "/tenants" },
  { icon: DollarSign, label: "Rent & Payments", path: "/payments" },
  { icon: Wrench, label: "Maintenance", path: "/maintenance" },
  { icon: BarChart3, label: "Reports & Analytics", path: "/reports" },
];

const tenantNavItems = [
  { icon: Home, label: "My Unit & Lease", path: "/tenant/dashboard" },
  { icon: DollarSign, label: "Pay Rent & History", path: "/tenant/payments" },
  { icon: Wrench, label: "Maintenance Requests", path: "/tenant/maintenance" },
];

import { getCachedUser } from "@/lib/apiClient";

export function Sidebar({ userRole: propRole }: AppSidebarProps) {
  const location = useLocation();
  const cachedRole = getCachedUser()?.role;
  const userRole = propRole || cachedRole || "owner";

  let navItems = tenantNavItems;
  let homeRoute = "/tenant/dashboard";


  if (userRole === "owner" || userRole === "landlord") {
    navItems = ownerNavItems;
    homeRoute = "/owner/dashboard";
  } else if (userRole === "manager") {
    navItems = managerNavItems;
    homeRoute = "/manager/dashboard";
  }

  const roleLabel =
    userRole === "owner" || userRole === "landlord"
      ? "Owner"
      : userRole === "manager"
      ? "Property Manager"
      : "Tenant";

  return (
    <ShadcnSidebar>
      <SidebarHeader className="border-b border-border/40 pb-3">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg" asChild>
              <Link to={homeRoute}>
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-primary-foreground font-bold shadow-sm">
                  PC
                </div>
                <div className="flex flex-col gap-0.5 leading-none">
                  <span className="font-semibold text-sm">ProprioConnect</span>
                  <span className="text-[11px] text-muted-foreground">{roleLabel} Portal</span>
                </div>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel className="text-xs uppercase tracking-wider text-muted-foreground/70">
            Navigation
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = location.pathname === item.path;
                return (
                  <SidebarMenuItem key={item.path}>
                    <SidebarMenuButton asChild isActive={isActive}>
                      <Link to={item.path} className="flex items-center gap-3">
                        <Icon className="h-4 w-4" />
                        <span className="font-medium text-sm">{item.label}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="border-t border-border/40 pt-2">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton asChild isActive={location.pathname === "/profile"}>
              <Link to="/profile" className="flex items-center gap-3">
                <Settings className="h-4 w-4" />
                <span className="text-sm">Profile & Settings</span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
      <SidebarRail />
    </ShadcnSidebar>
  );
}

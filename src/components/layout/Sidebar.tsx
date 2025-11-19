import { Home, MessageSquare, Wrench, DollarSign, Building2, Users, Settings } from "lucide-react";
import { NavLink } from "@/components/NavLink";
import { cn } from "@/lib/utils";

interface SidebarProps {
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

export function Sidebar({ userRole }: SidebarProps) {
  const navItems = userRole === "tenant" ? tenantNavItems : landlordNavItems;

  return (
    <aside className="hidden w-60 flex-col border-r border-border bg-surface md:flex">
      <nav className="flex flex-1 flex-col gap-2 p-4" aria-label="Main navigation">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
              )}
              activeClassName="bg-accent text-accent-foreground"
            >
              <Icon className="h-5 w-5" aria-hidden="true" />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
        
        <div className="mt-auto pt-4">
          <NavLink
            to="/profile"
            className={cn(
              "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
              "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
            )}
            activeClassName="bg-accent text-accent-foreground"
          >
            <Settings className="h-5 w-5" aria-hidden="true" />
            <span>Settings</span>
          </NavLink>
        </div>
      </nav>
    </aside>
  );
}

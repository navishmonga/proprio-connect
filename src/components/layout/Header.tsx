import { useEffect, useState } from "react";
import { User as UserIcon, Moon, Sun, Monitor, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Link, useNavigate } from "react-router-dom";
import { useTheme } from "@/components/ThemeProvider";
import { OrganizationSwitcher } from "./OrganizationSwitcher";
import { NotificationCenter } from "./NotificationCenter";
import { apiClient, getCachedUser } from "@/lib/apiClient";
import type { User } from "@/types";
import { toast } from "sonner";

interface HeaderProps {
  userRole?: string;
  userName?: string;
  currentOrgId?: string | null;
  currentUser?: User | null;
}

export function Header({
  userRole: initialRole,
  userName: initialName,
  currentOrgId,
  currentUser: propCurrentUser,
}: HeaderProps) {
  const { theme, setTheme } = useTheme();
  const navigate = useNavigate();
  const [currentUser, setCurrentUser] = useState<User | null>(
    () => propCurrentUser || getCachedUser(),
  );

  useEffect(() => {
    if (propCurrentUser) {
      setCurrentUser(propCurrentUser);
    } else if (!currentUser) {
      apiClient.auth
        .me()
        .then((user) => setCurrentUser(user))
        .catch(() => null);
    }
  }, [propCurrentUser]);


  const handleLogout = async () => {
    try {
      await apiClient.auth.logout();
    } catch {
      // ignore
    } finally {
      localStorage.removeItem("auth_token");
      toast.success("Logged out successfully");
      navigate("/auth");
    }
  };

  const displayName = currentUser?.name || initialName || "User";
  const displayRole = (currentUser?.role || initialRole || "tenant").replace("_", " ");

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="flex h-16 items-center justify-between px-4 md:px-6">
        <div className="flex items-center gap-4">
          <Link to="/" className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary shadow-sm shadow-primary/20">
              <span className="text-lg font-bold text-primary-foreground">PC</span>
            </div>
            <span className="text-lg font-bold tracking-tight">ProprioConnect</span>
          </Link>

          {/* Organization Switcher */}
          {currentUser && (
            <OrganizationSwitcher
              currentOrgId={currentUser.currentOrganizationId || currentOrgId}
              currentUser={currentUser}
            />
          )}
        </div>

        <div className="flex items-center gap-2">
          {/* Theme Toggle */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" aria-label="Toggle theme">
                {theme === "light" && <Sun className="h-5 w-5" />}
                {theme === "dark" && <Moon className="h-5 w-5" />}
                {theme === "system" && <Monitor className="h-5 w-5" />}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => setTheme("light")}>
                <Sun className="mr-2 h-4 w-4" />
                Light
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setTheme("dark")}>
                <Moon className="mr-2 h-4 w-4" />
                Dark
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setTheme("system")}>
                <Monitor className="mr-2 h-4 w-4" />
                System
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          {/* In-app Notification Bell */}
          {currentUser && <NotificationCenter />}

          {/* User Menu */}
          {currentUser ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="relative rounded-full" aria-label="User menu">
                  {currentUser.avatar ? (
                    <img
                      src={currentUser.avatar}
                      alt={currentUser.name}
                      className="h-8 w-8 rounded-full object-cover border"
                    />
                  ) : (
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-primary font-semibold text-xs">
                      {displayName.charAt(0).toUpperCase()}
                    </div>
                  )}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel>
                  <div className="flex flex-col gap-0.5">
                    <p className="text-sm font-semibold truncate">{displayName}</p>
                    <p className="text-xs text-muted-foreground truncate">{currentUser.email}</p>
                    <p className="text-[11px] font-medium text-primary capitalize mt-1">
                      {displayRole}
                    </p>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link to="/profile">Profile & Emergency Contacts</Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={handleLogout} className="text-destructive focus:text-destructive cursor-pointer">
                  <LogOut className="mr-2 h-4 w-4" />
                  Log out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <Link to="/auth">
              <Button size="sm">Sign In</Button>
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}

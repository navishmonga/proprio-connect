import { useState, useEffect } from "react";
import { Bell, Check, Clock, RefreshCw, AlertCircle, DollarSign, Wrench, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { ScrollArea } from "@/components/ui/scroll-area";
import { apiClient } from "@/lib/apiClient";
import type { AppNotification } from "@/types";
import { toast } from "sonner";

let cachedNotifications: AppNotification[] = [];
let cachedUnreadCount = 0;
let lastNotificationsFetch = 0;
let isFetchingNotifications = false;

export function NotificationCenter() {
  const [notifications, setNotifications] = useState<AppNotification[]>(() => cachedNotifications);
  const [unreadCount, setUnreadCount] = useState(() => cachedUnreadCount);
  const [loading, setLoading] = useState(false);
  const [triggeringJobs, setTriggeringJobs] = useState(false);

  const fetchNotifications = async (force = false) => {
    if (!force && Date.now() - lastNotificationsFetch < 30000 && cachedNotifications.length > 0) {
      setNotifications(cachedNotifications);
      setUnreadCount(cachedUnreadCount);
      return;
    }
    if (isFetchingNotifications) return;
    isFetchingNotifications = true;
    try {
      const res = await apiClient.notifications.list({ limit: 15 });
      const items = res.data || [];
      const count = res.unreadCount || 0;
      cachedNotifications = items;
      cachedUnreadCount = count;
      lastNotificationsFetch = Date.now();
      setNotifications(items);
      setUnreadCount(count);
    } catch {
      // ignore
    } finally {
      isFetchingNotifications = false;
    }
  };

  useEffect(() => {
    fetchNotifications();
    const interval = setInterval(() => fetchNotifications(true), 60000);
    return () => clearInterval(interval);
  }, []);


  const handleMarkRead = async (id: string) => {
    try {
      await apiClient.notifications.markRead(id);
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, read: true } : n)),
      );
      setUnreadCount((c) => Math.max(0, c - 1));
    } catch {
      // ignore
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await apiClient.notifications.markAllRead();
      setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
      setUnreadCount(0);
      toast.success("All notifications marked as read");
    } catch {
      toast.error("Failed to mark notifications read");
    }
  };

  const handleTriggerJobs = async () => {
    setTriggeringJobs(true);
    try {
      await apiClient.notifications.triggerDailyJobs();
      toast.success("Background scheduled jobs executed (Rent generation & Reminders)");
      await fetchNotifications();
    } catch (err: any) {
      toast.error(err.message || "Failed to trigger scheduled jobs");
    } finally {
      setTriggeringJobs(false);
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case "rent_due":
        return <AlertCircle className="h-4 w-4 text-amber-500" />;
      case "payment_received":
        return <DollarSign className="h-4 w-4 text-emerald-500" />;
      case "maintenance_update":
        return <Wrench className="h-4 w-4 text-blue-500" />;
      case "lease_expiry":
        return <FileText className="h-4 w-4 text-purple-500" />;
      default:
        return <Bell className="h-4 w-4 text-primary" />;
    }
  };

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="ghost" size="icon" className="relative" aria-label="Notifications">
          <Bell className="h-5 w-5" />
          {unreadCount > 0 && (
            <Badge
              variant="destructive"
              className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full p-0 text-xs font-semibold"
            >
              {unreadCount}
            </Badge>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-88 sm:w-96 p-0" align="end">
        <div className="flex items-center justify-between border-b p-3 bg-muted/30">
          <div className="flex items-center gap-2">
            <h3 className="font-semibold text-sm">Notifications</h3>
            {unreadCount > 0 && (
              <Badge variant="secondary" className="text-xs">
                {unreadCount} unread
              </Badge>
            )}
          </div>
          <div className="flex items-center gap-2">
            {unreadCount > 0 && (
              <Button
                variant="ghost"
                size="sm"
                className="h-auto p-1 text-xs text-primary"
                onClick={handleMarkAllRead}
              >
                Mark all read
              </Button>
            )}
          </div>
        </div>

        <ScrollArea className="h-[360px]">
          {notifications.length === 0 ? (
            <div className="flex flex-col items-center justify-center p-8 text-center text-muted-foreground">
              <Bell className="h-8 w-8 mb-2 opacity-40" />
              <p className="text-sm">No notifications yet</p>
            </div>
          ) : (
            notifications.map((n) => (
              <div
                key={n.id}
                onClick={() => !n.read && handleMarkRead(n.id)}
                className={`flex items-start gap-3 border-b p-3 cursor-pointer transition-colors hover:bg-muted/50 ${
                  !n.read ? "bg-primary/5" : ""
                }`}
              >
                <div className="mt-0.5 rounded-full p-1.5 bg-muted">
                  {getTypeIcon(n.type)}
                </div>
                <div className="flex-1 space-y-1">
                  <div className="flex items-center justify-between">
                    <p className={`text-xs ${!n.read ? "font-semibold text-foreground" : "font-medium text-muted-foreground"}`}>
                      {n.title}
                    </p>
                    <span className="text-[10px] text-muted-foreground">
                      {new Date(n.createdAt).toLocaleDateString([], { month: "short", day: "numeric" })}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground line-clamp-2">
                    {n.message}
                  </p>
                </div>
                {!n.read && (
                  <div className="h-2 w-2 rounded-full bg-primary mt-1" />
                )}
              </div>
            ))
          )}
        </ScrollArea>

        <div className="border-t p-2 bg-muted/20 flex items-center justify-between">
          <Button
            variant="ghost"
            size="sm"
            className="text-xs text-muted-foreground hover:text-foreground"
            onClick={fetchNotifications}
          >
            <RefreshCw className="mr-1 h-3 w-3" /> Refresh
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="text-xs"
            onClick={handleTriggerJobs}
            disabled={triggeringJobs}
          >
            <Clock className="mr-1 h-3 w-3" />
            {triggeringJobs ? "Running..." : "Run Cron Jobs"}
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  );
}

import { useEffect, useState } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { apiClient } from "@/lib/apiClient";
import type { ManagerDashboardData, User } from "@/types";
import { Wrench, Calendar, AlertCircle, ArrowUpRight, CheckCircle2, Clock } from "lucide-react";
import { Link } from "react-router-dom";
import { toast } from "sonner";

export default function ManagerDashboard() {
  const [data, setData] = useState<ManagerDashboardData | null>(null);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    try {
      const user = await apiClient.auth.me();
      setCurrentUser(user);
      if (user.currentOrganizationId) {
        const stats = await apiClient.reports.getManagerDashboard(user.currentOrganizationId);
        setData(stats);
      }
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleQuickStatusUpdate = async (id: string, newStatus: string) => {
    try {
      await apiClient.maintenance.updateStatus(id, newStatus);
      toast.success(`Request marked as ${newStatus.replace('_', ' ')}`);
      await loadData();
    } catch (err: any) {
      toast.error(err.message || "Failed to update status");
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight md:text-3xl">
              Property Operations Dashboard
            </h1>
            <p className="text-muted-foreground text-sm">
              Manage work orders, pending rent notices, and upcoming lease renewals.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Link to="/maintenance">
              <Button size="sm" className="gap-2">
                <Wrench className="h-4 w-4" /> Work Orders
              </Button>
            </Link>
          </div>
        </div>

        {/* 3 STAT TILES */}
        <div className="grid gap-4 sm:grid-cols-3">
          <Card className="border-border/60 shadow-sm">
            <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
              <CardTitle className="text-sm font-medium">Open Maintenance</CardTitle>
              <div className="rounded-lg bg-blue-500/10 p-2 text-blue-600">
                <Wrench className="h-5 w-5" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{data?.openMaintenanceRequests ?? 0}</div>
              <p className="text-xs text-muted-foreground mt-1">Requires inspection or vendor assignment</p>
            </CardContent>
          </Card>

          <Card className="border-border/60 shadow-sm">
            <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
              <CardTitle className="text-sm font-medium">Upcoming Leases</CardTitle>
              <div className="rounded-lg bg-purple-500/10 p-2 text-purple-600">
                <Calendar className="h-5 w-5" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{data?.upcomingLeases?.length ?? 0}</div>
              <p className="text-xs text-muted-foreground mt-1">Expiring within the next 60 days</p>
            </CardContent>
          </Card>

          <Card className="border-border/60 shadow-sm">
            <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
              <CardTitle className="text-sm font-medium">Overdue Payments</CardTitle>
              <div className="rounded-lg bg-red-500/10 p-2 text-red-600">
                <AlertCircle className="h-5 w-5" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-red-600 dark:text-red-400">
                ${data?.totalOverdueAmount?.toLocaleString() ?? 0}
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                {data?.overduePayments?.length ?? 0} past due rent schedules
              </p>
            </CardContent>
          </Card>
        </div>

        {/* OPERATIONS GRIDS */}
        <div className="grid gap-6 lg:grid-cols-2">
          {/* Active Maintenance Requests */}
          <Card className="border-border/60 shadow-sm">
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle className="text-base font-semibold">Maintenance Work Queue</CardTitle>
                <CardDescription>Open, assigned, and in-progress requests</CardDescription>
              </div>
              <Link to="/maintenance">
                <Button variant="ghost" size="sm" className="text-xs gap-1">
                  All Tickets <ArrowUpRight className="h-3.5 w-3.5" />
                </Button>
              </Link>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {(!data?.maintenanceItems || data.maintenanceItems.length === 0) ? (
                  <p className="text-sm text-muted-foreground py-6 text-center">
                    No open maintenance requests.
                  </p>
                ) : (
                  data.maintenanceItems.map((item: any) => (
                    <div
                      key={item.id}
                      className="flex flex-col gap-2 rounded-lg border p-3 bg-card/60 transition-colors hover:bg-muted/30"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="text-sm font-semibold">{item.title}</p>
                          <p className="text-xs text-muted-foreground">
                            {item.propertyId?.name} • Unit {item.unitId?.unitNumber || "N/A"}
                          </p>
                        </div>
                        <Badge
                          variant={
                            item.priority === "urgent"
                              ? "destructive"
                              : item.priority === "high"
                              ? "default"
                              : "secondary"
                          }
                          className="capitalize text-[10px]"
                        >
                          {item.priority}
                        </Badge>
                      </div>

                      <div className="flex items-center justify-between pt-1">
                        <span className="text-xs text-muted-foreground">
                          Tenant: {item.tenantId?.name} ({item.tenantId?.phone || "No phone"})
                        </span>
                        <div className="flex gap-1.5">
                          {item.status === "open" && (
                            <Button
                              size="sm"
                              variant="outline"
                              className="h-7 text-xs"
                              onClick={() => handleQuickStatusUpdate(item.id, "in_progress")}
                            >
                              Start
                            </Button>
                          )}
                          {item.status === "in_progress" && (
                            <Button
                              size="sm"
                              className="h-7 text-xs bg-emerald-600 hover:bg-emerald-700"
                              onClick={() => handleQuickStatusUpdate(item.id, "completed")}
                            >
                              Complete
                            </Button>
                          )}
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>

          {/* Overdue Payments & Upcoming Leases */}
          <div className="space-y-6">
            {/* Overdue Rent */}
            <Card className="border-border/60 shadow-sm">
              <CardHeader className="flex flex-row items-center justify-between pb-3">
                <div>
                  <CardTitle className="text-base font-semibold">Overdue Rent Invoices</CardTitle>
                  <CardDescription>Unpaid rent past due date</CardDescription>
                </div>
                <Link to="/payments">
                  <Button variant="ghost" size="sm" className="text-xs gap-1">
                    Manage <ArrowUpRight className="h-3.5 w-3.5" />
                  </Button>
                </Link>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {(!data?.overduePayments || data.overduePayments.length === 0) ? (
                    <p className="text-sm text-muted-foreground py-4 text-center">
                      No overdue rent payments!
                    </p>
                  ) : (
                    data.overduePayments.map((item: any) => (
                      <div
                        key={item.id}
                        className="flex items-center justify-between rounded-lg border border-red-200/50 bg-red-500/5 p-3"
                      >
                        <div>
                          <p className="text-sm font-semibold">{item.tenantId?.name || "Tenant"}</p>
                          <p className="text-xs text-muted-foreground">
                            {item.propertyId?.name} • Due: {new Date(item.dueDate).toLocaleDateString()}
                          </p>
                        </div>
                        <div className="text-right">
                          <span className="text-sm font-bold text-red-600 dark:text-red-400">
                            ${item.amount?.toLocaleString()}
                          </span>
                          <Badge variant="destructive" className="ml-2 text-[10px]">
                            Overdue
                          </Badge>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Upcoming Leases */}
            <Card className="border-border/60 shadow-sm">
              <CardHeader className="flex flex-row items-center justify-between pb-3">
                <div>
                  <CardTitle className="text-base font-semibold">Upcoming Leases (Next 60 Days)</CardTitle>
                  <CardDescription>Leases scheduled to expire</CardDescription>
                </div>
                <Link to="/tenants">
                  <Button variant="ghost" size="sm" className="text-xs gap-1">
                    Leases <ArrowUpRight className="h-3.5 w-3.5" />
                  </Button>
                </Link>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {(!data?.upcomingLeases || data.upcomingLeases.length === 0) ? (
                    <p className="text-sm text-muted-foreground py-4 text-center">
                      No leases expiring soon.
                    </p>
                  ) : (
                    data.upcomingLeases.map((lease: any) => (
                      <div
                        key={lease.id}
                        className="flex items-center justify-between rounded-lg border p-3"
                      >
                        <div>
                          <p className="text-sm font-semibold">{lease.tenantId?.name || "Tenant"}</p>
                          <p className="text-xs text-muted-foreground">
                            {lease.propertyId?.name} • Unit {lease.unitId?.unitNumber || "N/A"}
                          </p>
                        </div>
                        <div className="text-right">
                          <span className="text-xs font-medium text-purple-600 dark:text-purple-400">
                            Expires {new Date(lease.endDate).toLocaleDateString()}
                          </span>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}

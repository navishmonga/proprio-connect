import { useEffect, useState } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { apiClient } from "@/lib/apiClient";
import type { OwnerDashboardData, User } from "@/types";
import { Building2, DollarSign, Users, AlertTriangle, ArrowUpRight, TrendingUp, Plus } from "lucide-react";
import { Link } from "react-router-dom";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, PieChart, Pie } from "recharts";

export default function OwnerDashboard() {
  const [data, setData] = useState<OwnerDashboardData | null>(null);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const user = await apiClient.auth.me();
        setCurrentUser(user);
        if (user.currentOrganizationId) {
          const stats = await apiClient.reports.getOwnerDashboard(user.currentOrganizationId);
          setData(stats);
        }
      } catch {
        // ignore
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const occupancyChartData = [
    { name: "Occupied", value: data?.occupiedUnits || 0, color: "#10b981" },
    { name: "Vacant", value: data?.vacantUnits || 0, color: "#3b82f6" },
    { name: "Maintenance", value: data?.maintenanceUnits || 0, color: "#f59e0b" },
  ];

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Welcome Header */}
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight md:text-3xl">
              Owner Portfolio Overview
            </h1>
            <p className="text-muted-foreground text-sm">
              Real-time portfolio metrics, rent roll, and collection analytics.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Link to="/properties">
              <Button size="sm" className="gap-2">
                <Plus className="h-4 w-4" /> Add Property
              </Button>
            </Link>
            <Link to="/reports">
              <Button size="sm" variant="outline" className="gap-2">
                <TrendingUp className="h-4 w-4" /> View Full Reports
              </Button>
            </Link>
          </div>
        </div>

        {/* 4 PRIMARY METRIC TILES */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {/* Total Properties */}
          <Card className="border-border/60 shadow-sm">
            <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
              <CardTitle className="text-sm font-medium">Total Properties</CardTitle>
              <div className="rounded-lg bg-primary/10 p-2 text-primary">
                <Building2 className="h-5 w-5" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{data?.totalProperties ?? 0}</div>
              <p className="text-xs text-muted-foreground mt-1">
                {data?.totalUnits ?? 0} total residential/commercial units
              </p>
            </CardContent>
          </Card>

          {/* Portfolio Occupancy */}
          <Card className="border-border/60 shadow-sm">
            <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
              <CardTitle className="text-sm font-medium">Occupancy Rate</CardTitle>
              <div className="rounded-lg bg-emerald-500/10 p-2 text-emerald-600">
                <Users className="h-5 w-5" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{data?.occupancyRate ?? 0}%</div>
              <p className="text-xs text-muted-foreground mt-1">
                {data?.occupiedUnits ?? 0} occupied / {data?.vacantUnits ?? 0} vacant
              </p>
            </CardContent>
          </Card>

          {/* Monthly Rent Roll */}
          <Card className="border-border/60 shadow-sm">
            <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
              <CardTitle className="text-sm font-medium">Monthly Rent Roll</CardTitle>
              <div className="rounded-lg bg-blue-500/10 p-2 text-blue-600">
                <DollarSign className="h-5 w-5" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                ${data?.monthlyRent?.toLocaleString() ?? 0}
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                Contracted monthly lease revenues
              </p>
            </CardContent>
          </Card>

          {/* Outstanding Payments */}
          <Card className="border-border/60 shadow-sm">
            <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
              <CardTitle className="text-sm font-medium">Outstanding Balance</CardTitle>
              <div className="rounded-lg bg-amber-500/10 p-2 text-amber-600">
                <AlertTriangle className="h-5 w-5" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-amber-600 dark:text-amber-400">
                ${data?.outstandingPayments?.toLocaleString() ?? 0}
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                {data?.unpaidCount ?? 0} pending/overdue rent invoices
              </p>
            </CardContent>
          </Card>
        </div>

        {/* CHARTS ROW */}
        <div className="grid gap-6 md:grid-cols-2">
          {/* Unit Occupancy Breakdown */}
          <Card className="border-border/60 shadow-sm">
            <CardHeader>
              <CardTitle className="text-base font-semibold">Unit Status Distribution</CardTitle>
              <CardDescription>Breakdown across vacant, occupied, and maintenance units</CardDescription>
            </CardHeader>
            <CardContent className="h-[260px] flex items-center justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={occupancyChartData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={90}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {occupancyChartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
              <div className="flex flex-col gap-2 pr-4 text-xs">
                {occupancyChartData.map((item) => (
                  <div key={item.name} className="flex items-center gap-2">
                    <div className="h-3 w-3 rounded-full" style={{ backgroundColor: item.color }} />
                    <span className="font-medium">{item.name}:</span>
                    <span className="text-muted-foreground">{item.value} units</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Recent Payment Transactions */}
          <Card className="border-border/60 shadow-sm">
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle className="text-base font-semibold">Recent Payments</CardTitle>
                <CardDescription>Latest collected rent payments</CardDescription>
              </div>
              <Link to="/payments">
                <Button variant="ghost" size="sm" className="text-xs gap-1">
                  View All <ArrowUpRight className="h-3.5 w-3.5" />
                </Button>
              </Link>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {(!data?.recentPayments || data.recentPayments.length === 0) ? (
                  <p className="text-sm text-muted-foreground py-6 text-center">
                    No recent payments recorded.
                  </p>
                ) : (
                  data.recentPayments.map((p: any) => (
                    <div key={p.id} className="flex items-center justify-between border-b pb-2 last:border-0">
                      <div>
                        <p className="text-sm font-semibold">{p.tenantId?.name || "Tenant"}</p>
                        <p className="text-xs text-muted-foreground">
                          {p.propertyId?.name || "Property"} • {p.method?.toUpperCase()}
                        </p>
                      </div>
                      <div className="text-right">
                        <span className="text-sm font-bold text-emerald-600 dark:text-emerald-400">
                          +${p.amount?.toLocaleString()}
                        </span>
                        <p className="text-[10px] text-muted-foreground">
                          {new Date(p.paidDate).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
}

import { useEffect, useState } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { apiClient } from "@/lib/apiClient";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import { DollarSign, Building2, Wrench, Download } from "lucide-react";
import { toast } from "sonner";

export default function ReportsView() {
  const [rentReport, setRentReport] = useState<any[]>([]);
  const [occupancyReport, setOccupancyReport] = useState<any[]>([]);
  const [maintenanceReport, setMaintenanceReport] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const user = await apiClient.auth.me();
        const orgId = user.currentOrganizationId;
        if (orgId) {
          const [rentRes, occRes, maintRes] = await Promise.all([
            apiClient.reports.getRentCollection(orgId),
            apiClient.reports.getOccupancy(orgId),
            apiClient.reports.getMaintenanceSummary(orgId),
          ]);
          setRentReport(rentRes.data || []);
          setOccupancyReport(occRes.data || []);
          setMaintenanceReport(maintRes || null);
        }
      } catch {
        // ignore
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const COLORS = ["#10b981", "#3b82f6", "#f59e0b", "#ef4444", "#8b5cf6"];

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight md:text-3xl">
              Portfolio Reports & Analytics
            </h1>
            <p className="text-muted-foreground text-sm">
              In-depth reports for rent collection rates, property occupancy, and maintenance turnaround.
            </p>
          </div>
          <Button
            size="sm"
            variant="outline"
            className="gap-2"
            onClick={() => toast.success("Exporting report data to CSV...")}
          >
            <Download className="h-4 w-4" /> Export CSV
          </Button>
        </div>

        {/* 3 TABS: RENT COLLECTION, OCCUPANCY, MAINTENANCE SUMMARY */}
        <Tabs defaultValue="rent" className="w-full">
          <TabsList className="grid w-full sm:w-[500px] grid-cols-3">
            <TabsTrigger value="rent" className="gap-1.5">
              <DollarSign className="h-3.5 w-3.5" /> Rent Collection
            </TabsTrigger>
            <TabsTrigger value="occupancy" className="gap-1.5">
              <Building2 className="h-3.5 w-3.5" /> Occupancy
            </TabsTrigger>
            <TabsTrigger value="maintenance" className="gap-1.5">
              <Wrench className="h-3.5 w-3.5" /> Maintenance
            </TabsTrigger>
          </TabsList>

          {/* 1. RENT COLLECTION REPORT */}
          <TabsContent value="rent" className="pt-4 space-y-6">
            <Card className="border-border/60 shadow-sm">
              <CardHeader>
                <CardTitle className="text-base">Rent Collection by Period</CardTitle>
                <CardDescription>Billed rent vs collected receipts vs overdue balance</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-[320px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={rentReport} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                      <XAxis dataKey="period" />
                      <YAxis />
                      <Tooltip formatter={(value) => `$${Number(value).toLocaleString()}`} />
                      <Legend />
                      <Bar dataKey="billed" name="Billed ($)" fill="#94a3b8" radius={[4, 4, 0, 0]} />
                      <Bar dataKey="collected" name="Collected ($)" fill="#10b981" radius={[4, 4, 0, 0]} />
                      <Bar dataKey="overdue" name="Overdue ($)" fill="#ef4444" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            <Card className="border-border/60 shadow-sm">
              <CardHeader>
                <CardTitle className="text-base">Period Breakdown Table</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="rounded-lg border overflow-x-auto">
                  <table className="w-full text-xs text-left">
                    <thead className="bg-muted/50 border-b font-medium text-muted-foreground">
                      <tr>
                        <th className="p-3">Period</th>
                        <th className="p-3">Billed</th>
                        <th className="p-3">Collected</th>
                        <th className="p-3">Overdue</th>
                        <th className="p-3">Collection Rate</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y">
                      {rentReport.map((row) => (
                        <tr key={row.period} className="hover:bg-muted/20">
                          <td className="p-3 font-semibold">{row.period}</td>
                          <td className="p-3">${row.billed?.toLocaleString()}</td>
                          <td className="p-3 text-emerald-600 font-semibold">${row.collected?.toLocaleString()}</td>
                          <td className="p-3 text-red-600 font-semibold">${row.overdue?.toLocaleString()}</td>
                          <td className="p-3">
                            <Badge variant={row.collectionRate >= 90 ? "default" : "secondary"}>
                              {row.collectionRate}%
                            </Badge>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* 2. OCCUPANCY REPORT */}
          <TabsContent value="occupancy" className="pt-4 space-y-6">
            <Card className="border-border/60 shadow-sm">
              <CardHeader>
                <CardTitle className="text-base">Property Occupancy Rates</CardTitle>
                <CardDescription>Occupied vs Vacant vs Maintenance units per property</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-[320px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={occupancyReport} layout="vertical" margin={{ top: 20, right: 30, left: 60, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                      <XAxis type="number" />
                      <YAxis dataKey="propertyName" type="category" width={120} />
                      <Tooltip />
                      <Legend />
                      <Bar dataKey="occupiedUnits" name="Occupied Units" fill="#10b981" stackId="a" />
                      <Bar dataKey="vacantUnits" name="Vacant Units" fill="#3b82f6" stackId="a" />
                      <Bar dataKey="maintenanceUnits" name="Maintenance Units" fill="#f59e0b" stackId="a" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            <Card className="border-border/60 shadow-sm">
              <CardHeader>
                <CardTitle className="text-base">Property Occupancy Ledger</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="rounded-lg border overflow-x-auto">
                  <table className="w-full text-xs text-left">
                    <thead className="bg-muted/50 border-b font-medium text-muted-foreground">
                      <tr>
                        <th className="p-3">Property Name</th>
                        <th className="p-3">Location</th>
                        <th className="p-3">Total Units</th>
                        <th className="p-3">Occupied</th>
                        <th className="p-3">Vacant</th>
                        <th className="p-3">Occupancy Rate</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y">
                      {occupancyReport.map((p) => (
                        <tr key={p.propertyId} className="hover:bg-muted/20">
                          <td className="p-3 font-semibold">{p.propertyName}</td>
                          <td className="p-3 text-muted-foreground">{p.city}, {p.state}</td>
                          <td className="p-3">{p.totalUnits}</td>
                          <td className="p-3 font-semibold text-emerald-600">{p.occupiedUnits}</td>
                          <td className="p-3 text-blue-600">{p.vacantUnits}</td>
                          <td className="p-3">
                            <Badge variant={p.occupancyRate >= 75 ? "default" : "secondary"}>
                              {p.occupancyRate}%
                            </Badge>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* 3. MAINTENANCE SUMMARY REPORT */}
          <TabsContent value="maintenance" className="pt-4 space-y-6">
            <div className="grid gap-4 sm:grid-cols-4">
              <Card className="border-border/60 shadow-sm">
                <CardHeader className="p-4 pb-2">
                  <CardTitle className="text-xs text-muted-foreground">Total Requests</CardTitle>
                </CardHeader>
                <CardContent className="p-4 pt-0">
                  <div className="text-2xl font-bold">{maintenanceReport?.totalRequests ?? 0}</div>
                </CardContent>
              </Card>

              <Card className="border-border/60 shadow-sm">
                <CardHeader className="p-4 pb-2">
                  <CardTitle className="text-xs text-muted-foreground">Open / Assigned</CardTitle>
                </CardHeader>
                <CardContent className="p-4 pt-0">
                  <div className="text-2xl font-bold text-blue-600">{maintenanceReport?.openCount ?? 0}</div>
                </CardContent>
              </Card>

              <Card className="border-border/60 shadow-sm">
                <CardHeader className="p-4 pb-2">
                  <CardTitle className="text-xs text-muted-foreground">In Progress</CardTitle>
                </CardHeader>
                <CardContent className="p-4 pt-0">
                  <div className="text-2xl font-bold text-amber-600">{maintenanceReport?.inProgressCount ?? 0}</div>
                </CardContent>
              </Card>

              <Card className="border-border/60 shadow-sm">
                <CardHeader className="p-4 pb-2">
                  <CardTitle className="text-xs text-muted-foreground">Completed</CardTitle>
                </CardHeader>
                <CardContent className="p-4 pt-0">
                  <div className="text-2xl font-bold text-emerald-600">{maintenanceReport?.completedCount ?? 0}</div>
                </CardContent>
              </Card>
            </div>

            <Card className="border-border/60 shadow-sm">
              <CardHeader>
                <CardTitle className="text-base">Requests by Category</CardTitle>
                <CardDescription>Breakdown of service requests by issue type</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-[280px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={maintenanceReport?.categories || []} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                      <XAxis dataKey="category" />
                      <YAxis />
                      <Tooltip />
                      <Bar dataKey="count" name="Ticket Count" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  );
}

import { Header } from "@/components/layout/Header";
import { Sidebar } from "@/components/layout/Sidebar";
import { StatCard } from "@/components/ui/stat-card";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/ui/status-badge";
import { SidebarProvider, SidebarInset, SidebarTrigger } from "@/components/ui/sidebar";
import { Separator } from "@/components/ui/separator";
import { ChartContainer, ChartConfig, ChartTooltip, ChartTooltipContent, ChartLegend, ChartLegendContent } from "@/components/ui/chart";
import { Bar, BarChart, CartesianGrid, XAxis, YAxis, Line, LineChart } from "recharts";
import { DollarSign, Building2, Wrench, MessageSquare, AlertCircle, TrendingUp } from "lucide-react";
import { Link } from "react-router-dom";

export default function LandlordDashboard() {
  // Revenue data for chart
  const revenueData = [
    { month: "Aug", collected: 16500, expected: 18500 },
    { month: "Sep", collected: 18200, expected: 18500 },
    { month: "Oct", collected: 18500, expected: 18500 },
    { month: "Nov", collected: 18300, expected: 18500 },
    { month: "Dec", collected: 18500, expected: 18500 },
    { month: "Jan", collected: 16650, expected: 18500 },
  ];

  const revenueChartConfig = {
    collected: {
      label: "Collected",
      color: "hsl(var(--chart-1))",
    },
    expected: {
      label: "Expected",
      color: "hsl(var(--chart-2))",
    },
  } satisfies ChartConfig;

  // Maintenance trends
  const maintenanceData = [
    { month: "Aug", submitted: 8, resolved: 7 },
    { month: "Sep", submitted: 6, resolved: 8 },
    { month: "Oct", submitted: 5, resolved: 6 },
    { month: "Nov", submitted: 7, resolved: 5 },
    { month: "Dec", submitted: 4, resolved: 7 },
    { month: "Jan", submitted: 5, resolved: 3 },
  ];

  const maintenanceChartConfig = {
    submitted: {
      label: "Submitted",
      color: "hsl(var(--chart-3))",
    },
    resolved: {
      label: "Resolved",
      color: "hsl(var(--chart-4))",
    },
  } satisfies ChartConfig;

  const properties = [
    {
      id: 1,
      name: "Maple Apartments",
      address: "123 Main Street",
      units: 12,
      occupied: 11,
      occupancyRate: "92%",
    },
    {
      id: 2,
      name: "Oak Residences",
      address: "456 Oak Avenue",
      units: 8,
      occupied: 8,
      occupancyRate: "100%",
    },
  ];

  const maintenanceQueue = [
    {
      id: 1,
      property: "Maple Apartments",
      unit: "4B",
      issue: "Kitchen sink leaking",
      status: "in-progress" as const,
      priority: "High",
    },
    {
      id: 2,
      property: "Maple Apartments",
      unit: "7A",
      issue: "AC not cooling properly",
      status: "submitted" as const,
      priority: "Medium",
    },
    {
      id: 3,
      property: "Oak Residences",
      unit: "2C",
      issue: "Broken window latch",
      status: "scheduled" as const,
      priority: "Low",
    },
  ];

  return (
    <SidebarProvider>
      <Sidebar userRole="landlord" />
      <SidebarInset>
        <Header userRole="landlord" userName="John Smith" unreadNotifications={5} />
        <div className="flex flex-1 flex-col gap-4 p-4 pt-0">
          <div className="flex h-16 shrink-0 items-center gap-2 border-b px-4">
            <SidebarTrigger className="-ml-1" />
            <Separator orientation="vertical" className="mr-2 h-4" />
          </div>
          <main className="flex-1 overflow-y-auto bg-background p-6 md:p-8">
          <div className="mx-auto max-w-7xl space-y-8">
            {/* Welcome Header */}
            <div>
              <h1 className="mb-2 text-3xl font-bold">Good afternoon, John</h1>
              <p className="text-muted-foreground">
                Here's what's happening with your properties today
              </p>
            </div>

            {/* Stats Grid */}
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
              <Link to="/landlord/payments">
                <StatCard
                  title="Expected This Month"
                  value="$18,500"
                  icon={DollarSign}
                  description="Across all properties"
                  trend={{ value: "+12% vs last month", isPositive: true }}
                />
              </Link>
              <StatCard
                title="Overdue Payments"
                value="$1,850"
                icon={AlertCircle}
                description="1 tenant"
                className="border-error/20"
                trend={{ value: "-25% vs last month", isPositive: true }}
              />
              <Link to="/landlord/maintenance">
                <StatCard
                  title="Open Maintenance"
                  value="5"
                  icon={Wrench}
                  description="2 high priority"
                  trend={{ value: "-17% vs last month", isPositive: true }}
                />
              </Link>
              <Link to="/landlord/messages">
                <StatCard
                  title="Unread Messages"
                  value="8"
                  icon={MessageSquare}
                  description="From 4 tenants"
                />
              </Link>
            </div>

            {/* Charts Section */}
            <div className="grid gap-6 lg:grid-cols-2">
              {/* Revenue Chart */}
              <Card className="shadow-card">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle>Revenue Overview</CardTitle>
                      <CardDescription>Collected vs expected payments</CardDescription>
                    </div>
                    <Link to="/landlord/payments">
                      <Button variant="outline" size="sm">
                        View Details
                      </Button>
                    </Link>
                  </div>
                </CardHeader>
                <CardContent>
                  <ChartContainer config={revenueChartConfig} className="h-[250px] w-full">
                    <BarChart
                      accessibilityLayer
                      data={revenueData}
                      margin={{ top: 10, right: 10, left: 10, bottom: 0 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" vertical={false} />
                      <XAxis
                        dataKey="month"
                        tickLine={false}
                        axisLine={false}
                        tickMargin={8}
                      />
                      <YAxis
                        tickLine={false}
                        axisLine={false}
                        tickMargin={8}
                        tickFormatter={(value) => `$${value / 1000}k`}
                      />
                      <ChartTooltip content={<ChartTooltipContent />} />
                      <ChartLegend content={<ChartLegendContent />} />
                      <Bar dataKey="collected" fill="var(--color-collected)" radius={4} />
                      <Bar dataKey="expected" fill="var(--color-expected)" radius={4} />
                    </BarChart>
                  </ChartContainer>
                </CardContent>
              </Card>

              {/* Maintenance Trends Chart */}
              <Card className="shadow-card">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle>Maintenance Trends</CardTitle>
                      <CardDescription>Submitted vs resolved requests</CardDescription>
                    </div>
                    <Link to="/landlord/maintenance">
                      <Button variant="outline" size="sm">
                        View All
                      </Button>
                    </Link>
                  </div>
                </CardHeader>
                <CardContent>
                  <ChartContainer config={maintenanceChartConfig} className="h-[250px] w-full">
                    <LineChart
                      accessibilityLayer
                      data={maintenanceData}
                      margin={{ top: 10, right: 10, left: 10, bottom: 0 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" vertical={false} />
                      <XAxis
                        dataKey="month"
                        tickLine={false}
                        axisLine={false}
                        tickMargin={8}
                      />
                      <YAxis
                        tickLine={false}
                        axisLine={false}
                        tickMargin={8}
                      />
                      <ChartTooltip content={<ChartTooltipContent />} />
                      <ChartLegend content={<ChartLegendContent />} />
                      <Line
                        type="monotone"
                        dataKey="submitted"
                        stroke="var(--color-submitted)"
                        strokeWidth={2}
                        dot={{ fill: "var(--color-submitted)" }}
                      />
                      <Line
                        type="monotone"
                        dataKey="resolved"
                        stroke="var(--color-resolved)"
                        strokeWidth={2}
                        dot={{ fill: "var(--color-resolved)" }}
                      />
                    </LineChart>
                  </ChartContainer>
                </CardContent>
              </Card>
            </div>

            <div className="grid gap-6 lg:grid-cols-2">
              {/* Properties Overview */}
              <Card className="shadow-card">
                <CardHeader className="flex flex-row items-center justify-between">
                  <CardTitle>Properties</CardTitle>
                  <Link to="/landlord/properties">
                    <Button size="sm" variant="outline">
                      View All
                    </Button>
                  </Link>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {properties.map((property) => (
                      <div
                        key={property.id}
                        className="flex items-center justify-between rounded-lg border border-border p-4 transition-colors hover:bg-accent"
                      >
                        <div className="flex items-center gap-3">
                          <div className="rounded-lg bg-primary/10 p-2">
                            <Building2 className="h-5 w-5 text-primary" />
                          </div>
                          <div>
                            <p className="font-medium">{property.name}</p>
                            <p className="text-sm text-muted-foreground">{property.address}</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-sm font-medium">{property.occupancyRate}</p>
                          <p className="text-xs text-muted-foreground">
                            {property.occupied}/{property.units} units
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Maintenance Queue */}
              <Card className="shadow-card">
                <CardHeader className="flex flex-row items-center justify-between">
                  <CardTitle>Maintenance Queue</CardTitle>
                  <Link to="/landlord/maintenance">
                    <Button size="sm" variant="outline">
                      View All
                    </Button>
                  </Link>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {maintenanceQueue.map((request) => (
                      <div
                        key={request.id}
                        className="flex items-center justify-between rounded-lg border border-border p-4"
                      >
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <p className="font-medium">{request.issue}</p>
                            {request.priority === "High" && (
                              <span className="inline-flex items-center rounded-full bg-error/10 px-2 py-0.5 text-xs font-medium text-error">
                                {request.priority}
                              </span>
                            )}
                          </div>
                          <p className="text-sm text-muted-foreground">
                            {request.property} • Unit {request.unit}
                          </p>
                        </div>
                        <StatusBadge status={request.status} />
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Quick Actions */}
            <Card className="shadow-card">
              <CardHeader>
                <CardTitle>Quick Actions</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-4">
                  <Link to="/landlord/properties">
                    <Button variant="outline" className="h-auto w-full flex-col gap-2 py-4">
                      <Building2 className="h-6 w-6" />
                      <span>Add Property</span>
                    </Button>
                  </Link>
                  <Link to="/landlord/messages">
                    <Button variant="outline" className="h-auto w-full flex-col gap-2 py-4">
                      <MessageSquare className="h-6 w-6" />
                      <span>Send Notice</span>
                    </Button>
                  </Link>
                  <Link to="/landlord/payments">
                    <Button variant="outline" className="h-auto w-full flex-col gap-2 py-4">
                      <DollarSign className="h-6 w-6" />
                      <span>View Reports</span>
                    </Button>
                  </Link>
                  <Link to="/landlord/maintenance">
                    <Button variant="outline" className="h-auto w-full flex-col gap-2 py-4">
                      <Wrench className="h-6 w-6" />
                      <span>Assign Task</span>
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          </div>
          </main>
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}

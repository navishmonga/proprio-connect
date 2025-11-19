import { Header } from "@/components/layout/Header";
import { Sidebar } from "@/components/layout/Sidebar";
import { StatCard } from "@/components/ui/stat-card";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/ui/status-badge";
import { DollarSign, Building2, Wrench, MessageSquare, AlertCircle } from "lucide-react";
import { Link } from "react-router-dom";

export default function LandlordDashboard() {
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
    <div className="flex min-h-screen flex-col">
      <Header userRole="landlord" userName="John Smith" unreadNotifications={5} />
      <div className="flex flex-1">
        <Sidebar userRole="landlord" />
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
                />
              </Link>
              <StatCard
                title="Overdue Payments"
                value="$1,850"
                icon={AlertCircle}
                description="1 tenant"
                className="border-error/20"
              />
              <Link to="/landlord/maintenance">
                <StatCard
                  title="Open Maintenance"
                  value="5"
                  icon={Wrench}
                  description="2 high priority"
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
    </div>
  );
}

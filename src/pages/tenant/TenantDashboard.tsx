import { Header } from "@/components/layout/Header";
import { Sidebar } from "@/components/layout/Sidebar";
import { StatCard } from "@/components/ui/stat-card";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/ui/status-badge";
import { DollarSign, MessageSquare, Wrench, Plus } from "lucide-react";
import { Link } from "react-router-dom";

export default function TenantDashboard() {
  const recentActivity = [
    {
      id: 1,
      type: "message",
      title: "New message from Property Manager",
      description: "Response about lease renewal",
      time: "2 hours ago",
    },
    {
      id: 2,
      type: "maintenance",
      title: "Maintenance request updated",
      description: "Kitchen sink repair - In Progress",
      time: "5 hours ago",
    },
    {
      id: 3,
      type: "payment",
      title: "Payment confirmed",
      description: "January rent payment received",
      time: "2 days ago",
    },
  ];

  const maintenanceRequests = [
    {
      id: 1,
      title: "Kitchen sink leaking",
      status: "in-progress" as const,
      date: "Jan 20, 2025",
    },
    {
      id: 2,
      title: "AC not cooling properly",
      status: "submitted" as const,
      date: "Jan 18, 2025",
    },
  ];

  return (
    <div className="flex min-h-screen flex-col">
      <Header userRole="tenant" userName="Sarah Johnson" unreadNotifications={3} />
      <div className="flex flex-1">
        <Sidebar userRole="tenant" />
        <main className="flex-1 overflow-y-auto bg-background p-6 md:p-8">
          <div className="mx-auto max-w-7xl space-y-8">
            {/* Welcome Header */}
            <div>
              <h1 className="mb-2 text-3xl font-bold">Good morning, Sarah</h1>
              <p className="text-muted-foreground">
                Unit 4B, Maple Apartments • 123 Main Street
              </p>
            </div>

            {/* Stats Grid */}
            <div className="grid gap-6 md:grid-cols-3">
              <Link to="/tenant/payments">
                <StatCard
                  title="Next Payment Due"
                  value="$1,850"
                  icon={DollarSign}
                  description="Due February 1, 2025"
                />
              </Link>
              <Link to="/tenant/maintenance">
                <StatCard
                  title="Active Maintenance"
                  value="2"
                  icon={Wrench}
                  description="1 in progress, 1 submitted"
                />
              </Link>
              <Link to="/tenant/messages">
                <StatCard
                  title="Unread Messages"
                  value="3"
                  icon={MessageSquare}
                  description="From property manager"
                />
              </Link>
            </div>

            <div className="grid gap-6 lg:grid-cols-2">
              {/* Recent Activity */}
              <Card className="shadow-card">
                <CardHeader>
                  <CardTitle>Recent Activity</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {recentActivity.map((activity) => (
                      <div
                        key={activity.id}
                        className="flex items-start gap-4 rounded-lg border border-border p-4 transition-colors hover:bg-accent"
                      >
                        <div className="flex-1 space-y-1">
                          <p className="font-medium">{activity.title}</p>
                          <p className="text-sm text-muted-foreground">{activity.description}</p>
                          <p className="text-xs text-muted-foreground">{activity.time}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Maintenance Requests */}
              <Card className="shadow-card">
                <CardHeader className="flex flex-row items-center justify-between">
                  <CardTitle>Maintenance Requests</CardTitle>
                  <Link to="/tenant/maintenance">
                    <Button size="sm" variant="outline">
                      <Plus className="mr-2 h-4 w-4" />
                      New Request
                    </Button>
                  </Link>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {maintenanceRequests.map((request) => (
                      <div
                        key={request.id}
                        className="flex items-center justify-between rounded-lg border border-border p-4"
                      >
                        <div className="space-y-1">
                          <p className="font-medium">{request.title}</p>
                          <p className="text-sm text-muted-foreground">{request.date}</p>
                        </div>
                        <StatusBadge status={request.status} />
                      </div>
                    ))}
                    {maintenanceRequests.length === 0 && (
                      <div className="py-8 text-center">
                        <p className="text-muted-foreground">No maintenance requests</p>
                        <Link to="/tenant/maintenance">
                          <Button variant="link" className="mt-2">
                            Report an issue
                          </Button>
                        </Link>
                      </div>
                    )}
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
                  <Link to="/tenant/messages">
                    <Button variant="outline" className="h-auto w-full flex-col gap-2 py-4">
                      <MessageSquare className="h-6 w-6" />
                      <span>Send Message</span>
                    </Button>
                  </Link>
                  <Link to="/tenant/maintenance">
                    <Button variant="outline" className="h-auto w-full flex-col gap-2 py-4">
                      <Wrench className="h-6 w-6" />
                      <span>Report Issue</span>
                    </Button>
                  </Link>
                  <Link to="/tenant/payments">
                    <Button variant="outline" className="h-auto w-full flex-col gap-2 py-4">
                      <DollarSign className="h-6 w-6" />
                      <span>View Payments</span>
                    </Button>
                  </Link>
                  <Link to="/profile">
                    <Button variant="outline" className="h-auto w-full flex-col gap-2 py-4">
                      <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                      </svg>
                      <span>Update Profile</span>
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

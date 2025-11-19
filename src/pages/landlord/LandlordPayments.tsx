import { Header } from "@/components/layout/Header";
import { Sidebar } from "@/components/layout/Sidebar";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/ui/status-badge";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { StatCard } from "@/components/ui/stat-card";
import { DollarSign, Download, TrendingUp, AlertCircle } from "lucide-react";

export default function LandlordPayments() {
  const payments = [
    {
      id: 1,
      date: "Jan 1, 2025",
      tenant: "Sarah Johnson",
      property: "Maple Apartments",
      unit: "4B",
      amount: "$1,850",
      status: "paid" as const,
      method: "Credit Card",
      transactionId: "TXN-20250101-001",
    },
    {
      id: 2,
      date: "Jan 1, 2025",
      tenant: "Mike Wilson",
      property: "Maple Apartments",
      unit: "5C",
      amount: "$2,100",
      status: "paid" as const,
      method: "Bank Transfer",
      transactionId: "TXN-20250101-002",
    },
    {
      id: 3,
      date: "Jan 1, 2025",
      tenant: "Jane Smith",
      property: "Maple Apartments",
      unit: "2A",
      amount: "$1,650",
      status: "paid" as const,
      method: "Credit Card",
      transactionId: "TXN-20250101-003",
    },
    {
      id: 4,
      date: "Jan 5, 2025",
      tenant: "Bob Johnson",
      property: "Maple Apartments",
      unit: "3A",
      amount: "$1,850",
      status: "overdue" as const,
      method: "Credit Card",
      dueDate: "Jan 1, 2025",
    },
    {
      id: 5,
      date: "Feb 1, 2025",
      tenant: "John Doe",
      property: "Maple Apartments",
      unit: "1A",
      amount: "$1,650",
      status: "pending" as const,
      method: "Credit Card",
      dueDate: "Feb 1, 2025",
    },
  ];

  return (
    <div className="flex min-h-screen flex-col">
      <Header userRole="landlord" userName="John Smith" unreadNotifications={5} />
      <div className="flex flex-1">
        <Sidebar userRole="landlord" />
        <main className="flex-1 overflow-y-auto bg-background p-6 md:p-8">
          <div className="mx-auto max-w-7xl space-y-8">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="mb-2 text-3xl font-bold">Payment Overview</h1>
                <p className="text-muted-foreground">
                  Track rent payments, overdue balances, and financial reports
                </p>
              </div>
              <Button>
                <Download className="mr-2 h-4 w-4" />
                Export Report
              </Button>
            </div>

            {/* Summary Stats */}
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
              <StatCard
                title="Collected This Month"
                value="$16,650"
                icon={DollarSign}
                description="From 9 tenants"
                trend={{ value: "+12% vs last month", isPositive: true }}
              />
              <StatCard
                title="Pending"
                value="$1,650"
                icon={TrendingUp}
                description="1 payment due"
              />
              <StatCard
                title="Overdue"
                value="$1,850"
                icon={AlertCircle}
                description="1 tenant"
                className="border-error/20"
              />
              <StatCard
                title="Expected Monthly"
                value="$18,500"
                icon={DollarSign}
                description="From all properties"
              />
            </div>

            {/* Filters */}
            <Card className="shadow-card">
              <CardContent className="p-4">
                <div className="flex flex-wrap gap-4">
                  <Select defaultValue="all">
                    <SelectTrigger className="w-[180px]">
                      <SelectValue placeholder="Property" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Properties</SelectItem>
                      <SelectItem value="maple">Maple Apartments</SelectItem>
                      <SelectItem value="oak">Oak Residences</SelectItem>
                    </SelectContent>
                  </Select>

                  <Select defaultValue="all">
                    <SelectTrigger className="w-[180px]">
                      <SelectValue placeholder="Status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Statuses</SelectItem>
                      <SelectItem value="paid">Paid</SelectItem>
                      <SelectItem value="pending">Pending</SelectItem>
                      <SelectItem value="overdue">Overdue</SelectItem>
                    </SelectContent>
                  </Select>

                  <Select defaultValue="jan2025">
                    <SelectTrigger className="w-[180px]">
                      <SelectValue placeholder="Period" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="jan2025">January 2025</SelectItem>
                      <SelectItem value="dec2024">December 2024</SelectItem>
                      <SelectItem value="q4-2024">Q4 2024</SelectItem>
                      <SelectItem value="2024">2024</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </CardContent>
            </Card>

            {/* Payment Table */}
            <Card className="shadow-card">
              <CardHeader>
                <CardTitle>Payment History</CardTitle>
                <CardDescription>Detailed transaction records across all properties</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Date</TableHead>
                        <TableHead>Tenant</TableHead>
                        <TableHead>Property / Unit</TableHead>
                        <TableHead>Amount</TableHead>
                        <TableHead>Method</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {payments.map((payment) => (
                        <TableRow key={payment.id}>
                          <TableCell className="font-medium">{payment.date}</TableCell>
                          <TableCell>{payment.tenant}</TableCell>
                          <TableCell>
                            <div>
                              <p className="font-medium">{payment.property}</p>
                              <p className="text-sm text-muted-foreground">Unit {payment.unit}</p>
                            </div>
                          </TableCell>
                          <TableCell className="font-medium">{payment.amount}</TableCell>
                          <TableCell className="text-muted-foreground">{payment.method}</TableCell>
                          <TableCell>
                            <StatusBadge status={payment.status} />
                          </TableCell>
                          <TableCell className="text-right">
                            {payment.status === "paid" ? (
                              <Button variant="ghost" size="sm">
                                <Download className="h-4 w-4" />
                                <span className="sr-only">Download receipt</span>
                              </Button>
                            ) : payment.status === "overdue" ? (
                              <Button variant="outline" size="sm" className="text-error">
                                Send Reminder
                              </Button>
                            ) : (
                              <Button variant="ghost" size="sm">
                                View
                              </Button>
                            )}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>

            {/* Payment Methods & Settings */}
            <div className="grid gap-6 lg:grid-cols-2">
              <Card className="shadow-card">
                <CardHeader>
                  <CardTitle>Payment Methods</CardTitle>
                  <CardDescription>Bank accounts for receiving payments</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between rounded-lg border border-border p-4">
                      <div>
                        <p className="font-medium">Chase Business Account</p>
                        <p className="text-sm text-muted-foreground">****1234</p>
                      </div>
                      <Badge>Primary</Badge>
                    </div>
                    <Button variant="link">+ Add bank account</Button>
                  </div>
                </CardContent>
              </Card>

              <Card className="shadow-card">
                <CardHeader>
                  <CardTitle>Automatic Reminders</CardTitle>
                  <CardDescription>Configure payment reminder settings</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium">3 days before due date</p>
                      <p className="text-sm text-muted-foreground">Email reminder</p>
                    </div>
                    <Badge variant="outline" className="bg-success/10 text-success">Enabled</Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium">1 day after overdue</p>
                      <p className="text-sm text-muted-foreground">Email + SMS</p>
                    </div>
                    <Badge variant="outline" className="bg-success/10 text-success">Enabled</Badge>
                  </div>
                  <Button variant="outline" size="sm" className="w-full">
                    Manage Settings
                  </Button>
                </CardContent>
              </Card>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}

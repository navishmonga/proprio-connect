import { Header } from "@/components/layout/Header";
import { Sidebar } from "@/components/layout/Sidebar";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/ui/status-badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { DollarSign, Download, CreditCard } from "lucide-react";

export default function TenantPayments() {
  const upcomingPayment = {
    amount: "$1,850",
    dueDate: "February 1, 2025",
    description: "Monthly Rent - Unit 4B",
  };

  const paymentHistory = [
    {
      id: 1,
      date: "Jan 1, 2025",
      description: "Monthly Rent - Unit 4B",
      amount: "$1,850",
      status: "paid" as const,
      method: "Credit Card",
      transactionId: "TXN-20250101-001",
    },
    {
      id: 2,
      date: "Dec 1, 2024",
      description: "Monthly Rent - Unit 4B",
      amount: "$1,850",
      status: "paid" as const,
      method: "Credit Card",
      transactionId: "TXN-20241201-001",
    },
    {
      id: 3,
      date: "Nov 1, 2024",
      description: "Monthly Rent - Unit 4B",
      amount: "$1,850",
      status: "paid" as const,
      method: "Credit Card",
      transactionId: "TXN-20241101-001",
    },
    {
      id: 4,
      date: "Oct 1, 2024",
      description: "Monthly Rent - Unit 4B",
      amount: "$1,850",
      status: "paid" as const,
      method: "Bank Transfer",
      transactionId: "TXN-20241001-001",
    },
  ];

  return (
    <div className="flex min-h-screen flex-col">
      <Header userRole="tenant" userName="Sarah Johnson" unreadNotifications={3} />
      <div className="flex flex-1">
        <Sidebar userRole="tenant" />
        <main className="flex-1 overflow-y-auto bg-background p-6 md:p-8">
          <div className="mx-auto max-w-5xl space-y-8">
            <div>
              <h1 className="mb-2 text-3xl font-bold">Payments</h1>
              <p className="text-muted-foreground">
                View your payment history and upcoming payments
              </p>
            </div>

            {/* Upcoming Payment */}
            <Card className="border-primary/20 shadow-card">
              <CardHeader>
                <div className="flex items-center gap-2">
                  <div className="rounded-lg bg-primary/10 p-2">
                    <DollarSign className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <CardTitle>Next Payment Due</CardTitle>
                    <CardDescription>{upcomingPayment.dueDate}</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex items-end justify-between">
                  <div className="space-y-1">
                    <p className="text-3xl font-bold">{upcomingPayment.amount}</p>
                    <p className="text-sm text-muted-foreground">{upcomingPayment.description}</p>
                  </div>
                  <Button>Pay Now</Button>
                </div>
              </CardContent>
            </Card>

            {/* Payment Method */}
            <Card className="shadow-card">
              <CardHeader>
                <CardTitle>Payment Method</CardTitle>
                <CardDescription>Manage your payment methods</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between rounded-lg border border-border p-4">
                  <div className="flex items-center gap-3">
                    <div className="rounded-lg bg-muted p-2">
                      <CreditCard className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="font-medium">Credit Card</p>
                      <p className="text-sm text-muted-foreground">•••• •••• •••• 4242</p>
                    </div>
                  </div>
                  <Button variant="outline" size="sm">Edit</Button>
                </div>
                <Button variant="link" className="mt-4">
                  + Add payment method
                </Button>
              </CardContent>
            </Card>

            {/* Payment History */}
            <Card className="shadow-card">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>Payment History</CardTitle>
                    <CardDescription>View and download past payment receipts</CardDescription>
                  </div>
                  <Button variant="outline" size="sm">
                    <Download className="mr-2 h-4 w-4" />
                    Export
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <Tabs defaultValue="all">
                  <TabsList>
                    <TabsTrigger value="all">All Payments</TabsTrigger>
                    <TabsTrigger value="paid">Paid</TabsTrigger>
                    <TabsTrigger value="pending">Pending</TabsTrigger>
                  </TabsList>
                  <TabsContent value="all" className="mt-4">
                    <div className="overflow-x-auto">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Date</TableHead>
                            <TableHead>Description</TableHead>
                            <TableHead>Method</TableHead>
                            <TableHead>Amount</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead className="text-right">Actions</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {paymentHistory.map((payment) => (
                            <TableRow key={payment.id}>
                              <TableCell className="font-medium">{payment.date}</TableCell>
                              <TableCell>{payment.description}</TableCell>
                              <TableCell className="text-muted-foreground">{payment.method}</TableCell>
                              <TableCell className="font-medium">{payment.amount}</TableCell>
                              <TableCell>
                                <StatusBadge status={payment.status} />
                              </TableCell>
                              <TableCell className="text-right">
                                <Button variant="ghost" size="sm">
                                  <Download className="h-4 w-4" />
                                  <span className="sr-only">Download receipt</span>
                                </Button>
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>
                  </TabsContent>
                </Tabs>
              </CardContent>
            </Card>
          </div>
        </main>
      </div>
    </div>
  );
}

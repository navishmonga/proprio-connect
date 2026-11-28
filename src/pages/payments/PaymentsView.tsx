import { useEffect, useState } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { apiClient } from "@/lib/apiClient";
import type { Payment, RentSchedule, User } from "@/types";
import {
  DollarSign,
  CreditCard,
  History,
  AlertCircle,
  CheckCircle,
  Plus,
  RefreshCw,
  Sparkles,
} from "lucide-react";
import { toast } from "sonner";

export default function PaymentsView() {
  const [schedules, setSchedules] = useState<RentSchedule[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [outstanding, setOutstanding] = useState<{ totalOutstanding: number; count: number }>({
    totalOutstanding: 0,
    count: 0,
  });
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  // Record payment dialog
  const [isRecordOpen, setIsRecordOpen] = useState(false);
  const [recordForm, setRecordForm] = useState({
    rentScheduleId: "",
    amount: 0,
    method: "bank_transfer" as "bank_transfer" | "credit_card" | "cash" | "check",
    notes: "",
  });

  const loadData = async () => {
    try {
      const user = await apiClient.auth.me();
      setCurrentUser(user);
      const orgId = user.currentOrganizationId;

      const [schedRes, payRes, balRes] = await Promise.all([
        apiClient.payments.getSchedules(orgId ? { organizationId: orgId } : {}),
        apiClient.payments.getHistory(orgId ? { organizationId: orgId } : {}),
        apiClient.payments.getBalance(orgId ? { organizationId: orgId } : {}),
      ]);

      setSchedules(schedRes || []);
      setPayments(payRes.data || []);
      setOutstanding({
        totalOutstanding: balRes.totalOutstanding || 0,
        count: balRes.count || 0,
      });
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleRecordPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    const schedule = schedules.find((s) => s.id === recordForm.rentScheduleId);
    if (!schedule) {
      toast.error("Please select a rent schedule invoice");
      return;
    }

    try {
      await apiClient.payments.record({
        organizationId: schedule.organizationId,
        rentScheduleId: schedule.id,
        propertyId: typeof schedule.propertyId === "object" ? (schedule.propertyId as any).id : schedule.propertyId,
        unitId: typeof schedule.unitId === "object" ? (schedule.unitId as any).id : schedule.unitId,
        tenantId: typeof schedule.tenantId === "object" ? (schedule.tenantId as any).id : schedule.tenantId,
        amount: recordForm.amount || schedule.amount,
        method: recordForm.method,
        notes: recordForm.notes || "Manually recorded payment",
      });

      toast.success("Payment recorded & invoice updated to Paid");
      setIsRecordOpen(false);
      await loadData();
    } catch (err: any) {
      toast.error(err.message || "Failed to record payment");
    }
  };

  // STRIPE TEST MODE SIMULATION
  const handleStripeSimulation = async (schedule: RentSchedule) => {
    try {
      toast.loading("Initiating Stripe Test Mode Checkout...", { id: "stripe" });
      const session = await apiClient.payments.createStripeSession(schedule.id);

      // Simulate webhook event dispatch immediately for demo/MVP!
      setTimeout(async () => {
        try {
          await apiClient.payments.triggerWebhook({
            event: "checkout.session.completed",
            data: {
              sessionId: session.sessionId,
              rentScheduleId: schedule.id,
              amount: session.amount,
              paymentIntentId: `pi_test_${Date.now()}`,
            },
          });
          toast.success("Stripe Webhook processed! Payment marked as PAID automatically.", {
            id: "stripe",
          });
          await loadData();
        } catch {
          toast.error("Webhook processing failed", { id: "stripe" });
        }
      }, 1200);
    } catch (err: any) {
      toast.error(err.message || "Failed to start Stripe session", { id: "stripe" });
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight md:text-3xl">
              Rent Billing & Payments
            </h1>
            <p className="text-muted-foreground text-sm">
              Monthly rent schedules, balance tracking, and Stripe test mode simulation.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button size="sm" className="gap-2" onClick={() => setIsRecordOpen(true)}>
              <Plus className="h-4 w-4" /> Record Payment
            </Button>
          </div>
        </div>

        {/* METRICS ROW */}
        <div className="grid gap-4 sm:grid-cols-3">
          <Card className="border-border/60 shadow-sm">
            <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
              <CardTitle className="text-sm font-medium">Outstanding Portfolio Balance</CardTitle>
              <div className="rounded-lg bg-amber-500/10 p-2 text-amber-600">
                <AlertCircle className="h-5 w-5" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-amber-600 dark:text-amber-400">
                ${outstanding.totalOutstanding.toLocaleString()}
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                {outstanding.count} invoices awaiting collection
              </p>
            </CardContent>
          </Card>

          <Card className="border-border/60 shadow-sm">
            <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
              <CardTitle className="text-sm font-medium">Total Invoices Tracked</CardTitle>
              <div className="rounded-lg bg-blue-500/10 p-2 text-blue-600">
                <DollarSign className="h-5 w-5" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{schedules.length}</div>
              <p className="text-xs text-muted-foreground mt-1">Generated across current and past periods</p>
            </CardContent>
          </Card>

          <Card className="border-border/60 shadow-sm">
            <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
              <CardTitle className="text-sm font-medium">Total Paid Transactions</CardTitle>
              <div className="rounded-lg bg-emerald-500/10 p-2 text-emerald-600">
                <CheckCircle className="h-5 w-5" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">
                {payments.length}
              </div>
              <p className="text-xs text-muted-foreground mt-1">Successfully settled payments</p>
            </CardContent>
          </Card>
        </div>

        {/* TABS: RENT SCHEDULES VS TRANSACTION HISTORY */}
        <Tabs defaultValue="schedules" className="w-full">
          <TabsList className="grid w-full sm:w-[380px] grid-cols-2">
            <TabsTrigger value="schedules">Rent Schedules ({schedules.length})</TabsTrigger>
            <TabsTrigger value="history">Payment History ({payments.length})</TabsTrigger>
          </TabsList>

          {/* RENT SCHEDULES TAB */}
          <TabsContent value="schedules" className="pt-4">
            <Card className="border-border/60 shadow-sm">
              <CardHeader>
                <CardTitle className="text-base">Monthly Rent Invoices</CardTitle>
                <CardDescription>
                  Automatically generated due dates, payment status, and instant Stripe simulation.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {schedules.map((s: any) => {
                    const isPending = s.status === "pending" || s.status === "overdue";
                    return (
                      <div
                        key={s.id}
                        className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-lg border p-3.5 bg-card/60"
                      >
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-semibold text-sm">
                              {s.tenantId?.name || "Tenant"}
                            </span>
                            <Badge
                              variant={
                                s.status === "paid"
                                  ? "default"
                                  : s.status === "overdue"
                                  ? "destructive"
                                  : "secondary"
                              }
                              className="capitalize text-[10px]"
                            >
                              {s.status}
                            </Badge>
                            <span className="text-xs text-muted-foreground">Period: {s.period}</span>
                          </div>
                          <p className="text-xs text-muted-foreground mt-1">
                            {s.propertyId?.name} • Unit {s.unitId?.unitNumber || "N/A"} • Due:{" "}
                            {new Date(s.dueDate).toLocaleDateString()}
                          </p>
                        </div>

                        <div className="flex items-center justify-between sm:justify-end gap-3 pt-2 sm:pt-0 border-t sm:border-0">
                          <span className="text-base font-bold text-foreground">
                            ${s.amount?.toLocaleString()}
                          </span>

                          {isPending && (
                            <Button
                              size="sm"
                              variant="outline"
                              className="h-8 gap-1.5 text-xs border-primary/30 text-primary hover:bg-primary/10"
                              onClick={() => {
                                setRecordForm((prev) => ({
                                  ...prev,
                                  rentScheduleId: s.id,
                                  amount: s.amount,
                                }));
                                setIsRecordOpen(true);
                              }}
                            >
                              <Plus className="h-3.5 w-3.5" />
                              Record Payment
                            </Button>
                          )}


                          {s.status === "paid" && (
                            <Badge className="bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-emerald-500/30 text-xs">
                              Paid on {s.paidAt ? new Date(s.paidAt).toLocaleDateString() : "Record"}
                            </Badge>
                          )}

                        </div>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* PAYMENT HISTORY TAB */}
          <TabsContent value="history" className="pt-4">
            <Card className="border-border/60 shadow-sm">
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <History className="h-4 w-4 text-primary" /> Recorded Transaction History
                </CardTitle>
                <CardDescription>
                  Full ledger of settled transactions with method and transaction ID.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {payments.map((p: any) => (
                    <div key={p.id} className="flex items-center justify-between border-b pb-3 last:border-0">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-sm">{p.tenantId?.name || "Tenant"}</span>
                          <Badge variant="outline" className="text-[10px] uppercase font-mono">
                            {p.method}
                          </Badge>
                        </div>
                        <p className="text-xs text-muted-foreground mt-0.5">
                          {p.propertyId?.name} • Ref: {p.transactionId || "N/A"}
                        </p>
                        {p.notes && <p className="text-[11px] text-muted-foreground italic mt-0.5">{p.notes}</p>}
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
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>

      {/* RECORD PAYMENT DIALOG */}
      <Dialog open={isRecordOpen} onOpenChange={setIsRecordOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Record Payment</DialogTitle>
            <DialogDescription>Manually record a payment received from a tenant.</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleRecordPayment} className="space-y-4 py-2">
            <div className="space-y-2">
              <Label>Select Outstanding Invoice</Label>
              <Select
                value={recordForm.rentScheduleId}
                onValueChange={(val) => {
                  const s = schedules.find((sched) => sched.id === val);
                  setRecordForm({
                    ...recordForm,
                    rentScheduleId: val,
                    amount: s?.amount || 0,
                  });
                }}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Choose rent schedule" />
                </SelectTrigger>
                <SelectContent>
                  {schedules
                    .filter((s) => s.status !== "paid")
                    .map((s: any) => (
                      <SelectItem key={s.id} value={s.id}>
                        {s.tenantId?.name} - {s.period} (${s.amount})
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Amount Received ($)</Label>
              <Input
                type="number"
                value={recordForm.amount}
                onChange={(e) => setRecordForm({ ...recordForm, amount: +e.target.value })}
                required
              />
            </div>
            <div className="space-y-2">
              <Label>Payment Method</Label>
              <Select
                value={recordForm.method}
                onValueChange={(val: any) => setRecordForm({ ...recordForm, method: val })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="bank_transfer">Bank Transfer (ACH)</SelectItem>
                  <SelectItem value="credit_card">Credit Card</SelectItem>
                  <SelectItem value="cash">Cash</SelectItem>
                  <SelectItem value="check">Check</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Notes (Optional)</Label>
              <Input
                placeholder="Check #4018 or bank transfer confirmation"
                value={recordForm.notes}
                onChange={(e) => setRecordForm({ ...recordForm, notes: e.target.value })}
              />
            </div>
            <DialogFooter>
              <Button type="button" variant="ghost" onClick={() => setIsRecordOpen(false)}>
                Cancel
              </Button>
              <Button type="submit">Save Payment Record</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  );
}

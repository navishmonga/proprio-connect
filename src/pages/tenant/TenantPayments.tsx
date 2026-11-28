import { useEffect, useState } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { apiClient } from "@/lib/apiClient";
import type { Payment, RentSchedule, User } from "@/types";
import { DollarSign, CreditCard, History, AlertCircle, CheckCircle, CheckCircle2, XCircle, Shield } from "lucide-react";
import { toast } from "sonner";

export default function TenantPayments() {
  const [schedules, setSchedules] = useState<RentSchedule[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  // Stripe Test Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [activeSchedule, setActiveSchedule] = useState<RentSchedule | null>(null);
  const [processing, setProcessing] = useState(false);

  const loadData = async () => {
    try {
      const user = await apiClient.auth.me();
      setCurrentUser(user);

      const [schedRes, payRes] = await Promise.all([
        apiClient.payments.getSchedules({ tenantId: user.id }),
        apiClient.payments.getHistory({ tenantId: user.id }),
      ]);

      setSchedules(schedRes || []);
      setPayments(payRes.data || []);
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const openCheckout = (schedule: RentSchedule) => {
    setActiveSchedule(schedule);
    setIsModalOpen(true);
  };

  const handleSimulatePayment = async (success: boolean) => {
    if (!activeSchedule) return;
    setProcessing(true);

    try {
      if (success) {
        toast.loading("Processing payment with Stripe...", { id: "stripe-sim" });
        const session = await apiClient.payments.createStripeSession(activeSchedule.id);

        await apiClient.payments.triggerWebhook({
          event: "checkout.session.completed",
          data: {
            sessionId: session.sessionId,
            rentScheduleId: activeSchedule.id,
            amount: session.amount,
            paymentIntentId: `pi_test_${Date.now()}`,
          },
        });

        toast.success(`Payment of $${activeSchedule.amount.toLocaleString()} successful! Invoice marked as Paid.`, {
          id: "stripe-sim",
        });
        setIsModalOpen(false);
        await loadData();
      } else {
        toast.loading("Simulating payment decline...", { id: "stripe-sim" });
        await apiClient.payments.triggerWebhook({
          event: "payment_intent.payment_failed",
          data: {
            sessionId: `cs_test_failed_${Date.now()}`,
            rentScheduleId: activeSchedule.id,
            amount: activeSchedule.amount,
          },
        });

        toast.error("Payment Failed: Card declined (test simulation). Your invoice remains Pending.", {
          id: "stripe-sim",
          duration: 4000,
        });
        setIsModalOpen(false);
      }
    } catch (err: any) {
      toast.error(err.message || "Payment simulation failed", { id: "stripe-sim" });
    } finally {
      setProcessing(false);
    }
  };


  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight md:text-3xl">Rent Payments & History</h1>
          <p className="text-muted-foreground text-sm">
            View upcoming rent dues, make simulated Stripe payments, and view payment receipts.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          {/* RENT INVOICES */}
          <Card className="border-border/60 shadow-sm">
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <DollarSign className="h-4 w-4 text-primary" /> Monthly Rent Invoices
              </CardTitle>
              <CardDescription>Rent generation schedule and payment status</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {schedules.length === 0 ? (
                  <p className="text-xs text-muted-foreground py-6 text-center">No rent schedules found.</p>
                ) : (
                  schedules.map((s: any) => {
                    const isPending = s.status === "pending" || s.status === "overdue";
                    return (
                      <div
                        key={s.id}
                        className="flex items-center justify-between p-3 rounded-lg border bg-card/60 text-xs"
                      >
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-semibold text-sm">Period: {s.period}</span>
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
                          </div>
                          <p className="text-muted-foreground mt-0.5">
                            Due by: {new Date(s.dueDate).toLocaleDateString()}
                          </p>
                        </div>

                        <div className="flex items-center gap-3">
                          <span className="font-bold text-sm">${s.amount?.toLocaleString()}</span>
                          {isPending ? (
                            <Button
                              size="sm"
                              className="h-8 gap-1.5 text-xs bg-indigo-600 hover:bg-indigo-700 text-white"
                              onClick={() => openCheckout(s)}
                            >
                              <CreditCard className="h-3 w-3" /> Pay Now
                            </Button>
                          ) : (
                            <Badge className="bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-emerald-500/30 text-[10px]">
                              Paid
                            </Badge>
                          )}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </CardContent>
          </Card>

          {/* PAYMENT RECEIPTS */}
          <Card className="border-border/60 shadow-sm">
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <History className="h-4 w-4 text-primary" /> Payment Receipts
              </CardTitle>
              <CardDescription>Historical receipts and settlement records</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {payments.length === 0 ? (
                  <p className="text-xs text-muted-foreground py-6 text-center">No payment history yet.</p>
                ) : (
                  payments.map((p: any) => (
                    <div key={p.id} className="flex items-center justify-between border-b pb-2.5 last:border-0 text-xs">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-semibold">${p.amount?.toLocaleString()}</span>
                          <Badge variant="outline" className="text-[10px] uppercase font-mono">
                            {p.method}
                          </Badge>
                        </div>
                        <p className="text-[11px] text-muted-foreground mt-0.5">
                          Ref: {p.transactionId || "N/A"}
                        </p>
                      </div>
                      <div className="text-right">
                        <Badge className="bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-emerald-500/30 text-[10px]">
                          Settled
                        </Badge>
                        <p className="text-[10px] text-muted-foreground mt-0.5">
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

        {/* STRIPE TEST CHECKOUT SIMULATOR MODAL */}
        <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <div className="flex items-center justify-between pr-4">
                <div className="flex items-center gap-2">
                  <div className="flex h-7 w-7 items-center justify-center rounded bg-indigo-600 text-white font-bold text-xs shadow-sm">
                    S
                  </div>
                  <DialogTitle className="text-base font-semibold">
                    Stripe Checkout (Test Mode)
                  </DialogTitle>
                </div>
                <Badge variant="outline" className="text-[10px] text-indigo-600 dark:text-indigo-400 border-indigo-500/30 font-mono">
                  TEST SIMULATION
                </Badge>
              </div>
              <DialogDescription className="text-xs">
                Simulate tenant rent payment with instant webhook verification.
              </DialogDescription>
            </DialogHeader>

            {activeSchedule && (
              <div className="space-y-4 py-2">
                {/* Order Summary */}
                <div className="rounded-lg bg-muted/40 p-3.5 border border-border/60 space-y-2">
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-muted-foreground">Invoice Period:</span>
                    <span className="font-semibold text-foreground">{activeSchedule.period}</span>
                  </div>
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-muted-foreground">Due Date:</span>
                    <span>{new Date(activeSchedule.dueDate).toLocaleDateString()}</span>
                  </div>
                  <div className="border-t border-border/60 pt-2 flex justify-between items-center">
                    <span className="font-semibold text-sm">Total Amount Due:</span>
                    <span className="font-bold text-lg text-primary">
                      ${activeSchedule.amount.toLocaleString()}
                    </span>
                  </div>
                </div>

                {/* Simulated Card Details */}
                <div className="rounded-lg border p-3 bg-card space-y-2">
                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <span className="flex items-center gap-1.5 font-medium text-foreground">
                      <CreditCard className="h-3.5 w-3.5 text-primary" /> Test Card Details
                    </span>
                    <Badge variant="secondary" className="text-[10px]">Pre-filled</Badge>
                  </div>
                  <div className="font-mono text-sm tracking-widest bg-muted/60 p-2 rounded border text-center">
                    4242 •••• •••• 4242
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-xs font-mono text-center">
                    <div className="bg-muted/40 p-1.5 rounded border text-muted-foreground">
                      Exp: 12/28
                    </div>
                    <div className="bg-muted/40 p-1.5 rounded border text-muted-foreground">
                      CVC: 123
                    </div>
                  </div>
                </div>

                {/* Outcome Selection Note */}
                <p className="text-[11px] text-muted-foreground text-center">
                  Select payment outcome to test webhook handling and invoice state:
                </p>

                {/* Decision Buttons (Razorpay-style Test Experience) */}
                <div className="grid grid-cols-2 gap-3 pt-1">
                  <Button
                    type="button"
                    className="w-full bg-emerald-600 hover:bg-emerald-700 text-white gap-1.5 text-xs h-10 shadow-sm"
                    onClick={() => handleSimulatePayment(true)}
                    disabled={processing}
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    {processing ? "Processing..." : "Simulate Success"}
                  </Button>

                  <Button
                    type="button"
                    variant="destructive"
                    className="w-full gap-1.5 text-xs h-10 shadow-sm"
                    onClick={() => handleSimulatePayment(false)}
                    disabled={processing}
                  >
                    <XCircle className="h-4 w-4" />
                    {processing ? "Processing..." : "Simulate Failure"}
                  </Button>
                </div>
              </div>
            )}

            <DialogFooter className="sm:justify-center border-t border-border/40 pt-2">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="text-xs text-muted-foreground"
                onClick={() => setIsModalOpen(false)}
                disabled={processing}
              >
                Cancel
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </DashboardLayout>
  );
}


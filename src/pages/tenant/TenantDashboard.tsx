import { useEffect, useState } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { apiClient } from "@/lib/apiClient";
import type { Lease, MaintenanceRequest, RentSchedule, Unit, User } from "@/types";
import {
  Home,
  DollarSign,
  Wrench,
  CreditCard,
  Calendar,
  ShieldAlert,
  ArrowUpRight,
  Plus,
  Phone,
} from "lucide-react";
import { Link } from "react-router-dom";
import { toast } from "sonner";

export default function TenantDashboard() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [profileData, setProfileData] = useState<{
    currentAssignment?: any;
    activeLease?: Lease;
  }>({});
  const [schedules, setSchedules] = useState<RentSchedule[]>([]);
  const [maintenance, setMaintenance] = useState<MaintenanceRequest[]>([]);
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    try {
      const user = await apiClient.auth.me();
      setCurrentUser(user);

      const [profile, schedRes, maintRes] = await Promise.all([
        apiClient.tenants.getProfile(),
        apiClient.payments.getSchedules({ tenantId: user.id }),
        apiClient.maintenance.list({ tenantId: user.id }),
      ]);

      setProfileData(profile);
      setSchedules(schedRes || []);
      setMaintenance(maintRes || []);
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const pendingSchedule = schedules.find(
    (s) => s.status === "pending" || s.status === "overdue",
  );

  const handlePayNow = async (schedule: RentSchedule) => {
    try {
      toast.loading("Starting Stripe Test Mode Payment...", { id: "pay" });
      const session = await apiClient.payments.createStripeSession(schedule.id);

      // Simulate webhook dispatch for test payment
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
          toast.success("Rent payment successful! Receipt emailed.", { id: "pay" });
          await loadData();
        } catch {
          toast.error("Payment webhook failed", { id: "pay" });
        }
      }, 1200);
    } catch (err: any) {
      toast.error(err.message || "Payment initiation failed", { id: "pay" });
    }
  };

  const assignedUnit = profileData.currentAssignment?.unitId as Unit | undefined;
  const assignedProperty = profileData.currentAssignment?.propertyId as any;
  const activeLease = profileData.activeLease;

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Welcome Header */}
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight md:text-3xl">
              Welcome home, {currentUser?.name?.split(" ")[0]}
            </h1>
            <p className="text-muted-foreground text-sm">
              Your resident portal for rent payments, unit lease details, and maintenance.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Link to="/tenant/maintenance">
              <Button size="sm" variant="outline" className="gap-2">
                <Wrench className="h-4 w-4" /> Request Service
              </Button>
            </Link>
          </div>
        </div>

        {/* 3 STATS TILES */}
        <div className="grid gap-4 sm:grid-cols-3">
          {/* Active Lease & Unit */}
          <Card className="border-border/60 shadow-sm">
            <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
              <CardTitle className="text-sm font-medium">My Assigned Residence</CardTitle>
              <div className="rounded-lg bg-primary/10 p-2 text-primary">
                <Home className="h-5 w-5" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-xl font-bold">
                {assignedUnit ? `Unit ${assignedUnit.unitNumber}` : "No Unit Assigned"}
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                {assignedProperty?.name || "Pending assignment by manager"}
              </p>
            </CardContent>
          </Card>

          {/* Next Rent Due */}
          <Card className="border-border/60 shadow-sm">
            <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
              <CardTitle className="text-sm font-medium">Next Rent Payment</CardTitle>
              <div className="rounded-lg bg-emerald-500/10 p-2 text-emerald-600">
                <DollarSign className="h-5 w-5" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-xl font-bold">
                {pendingSchedule ? `$${pendingSchedule.amount?.toLocaleString()}` : "$0.00 (Settled)"}
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                {pendingSchedule
                  ? `Due on ${new Date(pendingSchedule.dueDate).toLocaleDateString()}`
                  : "All current invoices are paid"}
              </p>
            </CardContent>
          </Card>

          {/* Active Maintenance */}
          <Card className="border-border/60 shadow-sm">
            <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
              <CardTitle className="text-sm font-medium">Service Requests</CardTitle>
              <div className="rounded-lg bg-blue-500/10 p-2 text-blue-600">
                <Wrench className="h-5 w-5" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-xl font-bold">
                {maintenance.filter((m) => m.status !== "completed").length} Active
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                {maintenance.length} total work orders submitted
              </p>
            </CardContent>
          </Card>
        </div>

        {/* MAIN RESIDENCE DETAILS & RENT INVOICE BANNER */}
        <div className="grid gap-6 lg:grid-cols-12">
          {/* LEFT 7 cols: Residence & Lease Overview */}
          <div className="lg:col-span-7 space-y-6">
            <Card className="border-border/60 shadow-sm">
              <CardHeader className="pb-3">
                <CardTitle className="text-lg flex items-center gap-2">
                  <Home className="h-5 w-5 text-primary" /> Residence & Lease Agreement
                </CardTitle>
                <CardDescription>Details regarding your unit and tenancy agreement.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4 text-xs">
                {assignedUnit ? (
                  <div className="rounded-lg border p-4 bg-muted/10 space-y-3">
                    <div className="flex items-start justify-between">
                      <div>
                        <span className="font-bold text-base">Unit {assignedUnit.unitNumber}</span>
                        <p className="text-muted-foreground text-xs mt-0.5">
                          {assignedProperty?.name} • {assignedProperty?.address}
                        </p>
                      </div>
                      <Badge className="bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-emerald-500/30">
                        Occupied / Active Tenancy
                      </Badge>
                    </div>

                    <div className="grid grid-cols-3 gap-2 border-t pt-3 text-center">
                      <div>
                        <span className="text-muted-foreground block text-[10px]">Floor</span>
                        <span className="font-semibold text-sm">{assignedUnit.floor}</span>
                      </div>
                      <div>
                        <span className="text-muted-foreground block text-[10px]">Layout</span>
                        <span className="font-semibold text-sm">
                          {assignedUnit.bedrooms} Bed, {assignedUnit.bathrooms} Bath
                        </span>
                      </div>
                      <div>
                        <span className="text-muted-foreground block text-[10px]">Square Feet</span>
                        <span className="font-semibold text-sm">{assignedUnit.squareFeet} sqft</span>
                      </div>
                    </div>

                    {activeLease && (
                      <div className="border-t pt-3 space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-muted-foreground">Lease Period:</span>
                          <span className="font-semibold">
                            {new Date(activeLease.startDate).toLocaleDateString()} -{" "}
                            {new Date(activeLease.endDate).toLocaleDateString()}
                          </span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-muted-foreground">Contracted Rent:</span>
                          <span className="font-semibold text-emerald-600">
                            ${activeLease.monthlyRent?.toLocaleString()}/month
                          </span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-muted-foreground">Security Deposit:</span>
                          <span>${activeLease.securityDeposit?.toLocaleString()}</span>
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="rounded-lg border border-dashed p-8 text-center text-muted-foreground">
                    No active unit assignment yet. Your property manager will assign your unit shortly.
                  </div>
                )}

                {/* Emergency Contact */}
                <div className="rounded-lg border border-amber-200/50 bg-amber-500/5 p-3">
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-semibold text-amber-700 dark:text-amber-400 flex items-center gap-1.5">
                      <ShieldAlert className="h-4 w-4" /> Registered Emergency Contact
                    </span>
                    <Link to="/profile" className="text-[11px] text-primary hover:underline">
                      Edit
                    </Link>
                  </div>
                  <p className="font-medium">
                    {currentUser?.emergencyContact?.name || "No emergency contact listed"} (
                    {currentUser?.emergencyContact?.relationship || "N/A"})
                  </p>
                  <p className="text-muted-foreground mt-0.5">
                    {currentUser?.emergencyContact?.phone || "Please add an emergency phone number in your profile"}
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* RIGHT 5 cols: Rent Pay Action & Recent Requests */}
          <div className="lg:col-span-5 space-y-6">
            {/* Pay Rent Quick Card */}
            {pendingSchedule && (
              <Card className="border-primary/50 shadow-md bg-gradient-to-br from-card to-primary/5">
                <CardHeader className="pb-2">
                  <Badge variant="outline" className="w-fit text-primary border-primary/40 mb-1">
                    Payment Due
                  </Badge>
                  <CardTitle className="text-lg">Pay Current Rent</CardTitle>
                  <CardDescription className="text-xs">
                    Period: {pendingSchedule.period} • Due by {new Date(pendingSchedule.dueDate).toLocaleDateString()}
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-baseline justify-between">
                    <span className="text-sm text-muted-foreground">Total Due:</span>
                    <span className="text-3xl font-extrabold text-foreground">
                      ${pendingSchedule.amount?.toLocaleString()}
                    </span>
                  </div>
                  <Button
                    className="w-full gap-2 bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm"
                    onClick={() => handlePayNow(pendingSchedule)}
                  >
                    <CreditCard className="h-4 w-4" /> Pay with Stripe (Simulation)
                  </Button>
                </CardContent>
              </Card>
            )}

            {/* Recent Maintenance Requests */}
            <Card className="border-border/60 shadow-sm">
              <CardHeader className="flex flex-row items-center justify-between pb-3">
                <div>
                  <CardTitle className="text-base font-semibold">Service Requests</CardTitle>
                  <CardDescription>Track status of reported issues</CardDescription>
                </div>
                <Link to="/tenant/maintenance">
                  <Button variant="ghost" size="sm" className="text-xs gap-1">
                    View All <ArrowUpRight className="h-3.5 w-3.5" />
                  </Button>
                </Link>
              </CardHeader>
              <CardContent>
                <div className="space-y-2.5">
                  {maintenance.length === 0 ? (
                    <p className="text-xs text-muted-foreground py-4 text-center">
                      No service requests submitted.
                    </p>
                  ) : (
                    maintenance.slice(0, 3).map((m) => (
                      <div key={m.id} className="flex items-center justify-between rounded-lg border p-2.5 text-xs">
                        <div>
                          <p className="font-semibold">{m.title}</p>
                          <span className="text-[10px] text-muted-foreground capitalize">
                            Category: {m.category}
                          </span>
                        </div>
                        <Badge
                          variant={m.status === "completed" ? "default" : "secondary"}
                          className="capitalize text-[10px]"
                        >
                          {m.status.replace('_', ' ')}
                        </Badge>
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

import { useEffect, useState } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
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
import { apiClient } from "@/lib/apiClient";
import type { MaintenanceRequest, User } from "@/types";
import { Wrench, Plus, CheckCircle, Clock } from "lucide-react";
import { toast } from "sonner";

export default function TenantMaintenance() {
  const [requests, setRequests] = useState<MaintenanceRequest[]>([]);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [userProfile, setUserProfile] = useState<any>(null);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  const [form, setForm] = useState({
    title: "",
    description: "",
    category: "plumbing" as any,
    priority: "medium" as any,
    images: [] as string[],
  });

  const loadData = async () => {
    try {
      const user = await apiClient.auth.me();
      setCurrentUser(user);

      const [profile, reqs] = await Promise.all([
        apiClient.tenants.getProfile(),
        apiClient.maintenance.list({ tenantId: user.id }),
      ]);

      setUserProfile(profile);
      setRequests(reqs || []);
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const currentPropId =
      userProfile?.currentAssignment?.propertyId?.id ||
      userProfile?.currentAssignment?.propertyId?._id ||
      userProfile?.activeLease?.propertyId?.id ||
      userProfile?.activeLease?.propertyId?._id ||
      (typeof userProfile?.currentAssignment?.propertyId === "string"
        ? userProfile.currentAssignment.propertyId
        : undefined);

    const currentUnitId =
      userProfile?.currentAssignment?.unitId?.id ||
      userProfile?.currentAssignment?.unitId?._id ||
      userProfile?.activeLease?.unitId?.id ||
      userProfile?.activeLease?.unitId?._id ||
      (typeof userProfile?.currentAssignment?.unitId === "string"
        ? userProfile.currentAssignment.unitId
        : undefined);

    try {
      const payload: any = {
        title: form.title,
        description: form.description,
        category: form.category,
        priority: form.priority,
        images: form.images || [],
      };
      if (currentPropId) payload.propertyId = currentPropId;
      if (currentUnitId) payload.unitId = currentUnitId;

      await apiClient.maintenance.create(payload);


      toast.success("Maintenance request submitted successfully");
      setIsCreateOpen(false);
      setForm({
        title: "",
        description: "",
        category: "plumbing",
        priority: "medium",
        images: [],
      });
      await loadData();
    } catch (err: any) {
      toast.error(err.message || "Failed to submit request");
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight md:text-3xl">Maintenance Requests</h1>
            <p className="text-muted-foreground text-sm">
              Report an issue with your residence and track repair updates.
            </p>
          </div>
          <Button size="sm" className="gap-2" onClick={() => setIsCreateOpen(true)}>
            <Plus className="h-4 w-4" /> New Service Request
          </Button>
        </div>

        <div className="space-y-4">
          {requests.length === 0 ? (
            <Card className="border-border/60">
              <CardContent className="p-12 text-center text-muted-foreground">
                <Wrench className="h-8 w-8 mx-auto mb-2 opacity-40" />
                <p className="text-sm">You have not submitted any service requests.</p>
              </CardContent>
            </Card>
          ) : (
            requests.map((r) => (
              <Card key={r.id} className="border-border/60 shadow-sm">
                <CardHeader className="pb-2">
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle className="text-base font-semibold">{r.title}</CardTitle>
                      <CardDescription className="text-xs mt-0.5">
                        Category: <strong className="capitalize">{r.category}</strong> • Submitted:{" "}
                        {new Date(r.createdAt).toLocaleDateString()}
                      </CardDescription>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant="outline" className="capitalize text-[10px]">
                        Priority: {r.priority}
                      </Badge>
                      <Badge
                        variant={r.status === "completed" ? "default" : "secondary"}
                        className="capitalize text-[10px]"
                      >
                        {r.status.replace('_', ' ')}
                      </Badge>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3 text-xs">
                  <p className="text-muted-foreground leading-relaxed">{r.description}</p>

                  {r.completedAt && (
                    <div className="flex items-center gap-1.5 text-emerald-600 font-semibold border-t pt-2">
                      <CheckCircle className="h-4 w-4" />
                      <span>Resolved on {new Date(r.completedAt).toLocaleString()}</span>
                    </div>
                  )}

                  {r.internalNotes && r.internalNotes.length > 0 && (
                    <div className="border-t pt-2 space-y-1.5">
                      <span className="font-semibold text-muted-foreground text-[10px] block">Staff Notes:</span>
                      {r.internalNotes.map((n, idx) => (
                        <div key={idx} className="bg-muted/30 p-2 rounded text-[11px]">
                          <strong>{n.authorName}:</strong> {n.text}
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            ))
          )}
        </div>
      </div>

      {/* SUBMIT REQUEST DIALOG */}
      <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Report Maintenance Issue</DialogTitle>
            <DialogDescription>Submit details of the problem for property staff.</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleCreate} className="space-y-4 py-2">
            <div className="space-y-2">
              <Label>Issue Summary</Label>
              <Input
                placeholder="e.g. Bathroom sink pipe leaking"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                required
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label>Category</Label>
                <Select
                  value={form.category}
                  onValueChange={(val: any) => setForm({ ...form, category: val })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="plumbing">Plumbing</SelectItem>
                    <SelectItem value="electrical">Electrical</SelectItem>
                    <SelectItem value="hvac">HVAC</SelectItem>
                    <SelectItem value="appliance">Appliance</SelectItem>
                    <SelectItem value="structural">Structural</SelectItem>
                    <SelectItem value="other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1">
                <Label>Priority</Label>
                <Select
                  value={form.priority}
                  onValueChange={(val: any) => setForm({ ...form, priority: val })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="low">Low</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="high">High</SelectItem>
                    <SelectItem value="urgent">Urgent</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-2">
              <Label>Description</Label>
              <Textarea
                placeholder="Describe the issue in detail..."
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                required
              />
            </div>
            <div className="space-y-2">
              <Label>Photo / Attachment URL (Optional)</Label>
              <Input
                placeholder="https://example.com/photo.jpg"
                onBlur={(e) => {
                  if (e.target.value) setForm({ ...form, images: [e.target.value] });
                }}
              />
            </div>
            <DialogFooter>
              <Button type="button" variant="ghost" onClick={() => setIsCreateOpen(false)}>
                Cancel
              </Button>
              <Button type="submit">Submit Request</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  );
}

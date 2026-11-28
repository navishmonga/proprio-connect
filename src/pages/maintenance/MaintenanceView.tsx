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
import type { MaintenanceRequest, Property, Unit, User } from "@/types";
import {
  Wrench,
  Plus,
  UserPlus,
  MessageSquare,
  CheckCircle,
  Clock,
  AlertTriangle,
  Image as ImageIcon,
  Send,
} from "lucide-react";
import { toast } from "sonner";

export default function MaintenanceView() {
  const [requests, setRequests] = useState<MaintenanceRequest[]>([]);
  const [selectedRequest, setSelectedRequest] = useState<MaintenanceRequest | null>(null);
  const [properties, setProperties] = useState<Property[]>([]);
  const [managers, setManagers] = useState<User[]>([]);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [loading, setLoading] = useState(true);

  // Dialogs
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isAssignOpen, setIsAssignOpen] = useState(false);
  const [noteText, setNoteText] = useState("");

  // Create form
  const [createForm, setCreateForm] = useState({
    propertyId: "",
    unitId: "",
    title: "",
    description: "",
    category: "plumbing" as any,
    priority: "medium" as any,
    images: [] as string[],
  });

  // Assign form
  const [assignManagerId, setAssignManagerId] = useState("");

  const loadData = async () => {
    try {
      const user = await apiClient.auth.me();
      setCurrentUser(user);
      const orgId = user.currentOrganizationId;

      const params: Record<string, any> = {};
      if (orgId) params.organizationId = orgId;
      if (statusFilter !== "all") params.status = statusFilter;

      const [reqs, propsRes] = await Promise.all([
        apiClient.maintenance.list(params),
        apiClient.properties.list(orgId ? { organizationId: orgId } : {}),
      ]);

      setRequests(reqs || []);
      setProperties(propsRes.data || []);

      if (orgId) {
        const org = await apiClient.organizations.get(orgId);
        const staff = (org.members || [])
          .filter((m: any) => m.role === "manager" || m.role === "owner")
          .map((m: any) => m.user)
          .filter(Boolean);
        setManagers(staff);
      }

      if (reqs?.length > 0 && !selectedRequest) {
        setSelectedRequest(reqs[0]);
      } else if (selectedRequest) {
        const refreshed = reqs.find((r: any) => r.id === selectedRequest.id);
        if (refreshed) setSelectedRequest(refreshed);
      }
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [statusFilter]);

  const handleCreateRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload: any = {
        ...createForm,
        propertyId: createForm.propertyId || undefined,
        unitId: createForm.unitId ? createForm.unitId : undefined,
      };
      await apiClient.maintenance.create(payload);
      toast.success("Maintenance ticket submitted successfully");

      setIsCreateOpen(false);
      setCreateForm({
        propertyId: "",
        unitId: "",
        title: "",
        description: "",
        category: "plumbing",
        priority: "medium",
        images: [],
      });
      await loadData();
    } catch (err: any) {
      toast.error(err.message || "Failed to create maintenance request");
    }
  };

  const handleStatusChange = async (id: string, newStatus: string) => {
    try {
      await apiClient.maintenance.updateStatus(id, newStatus);
      toast.success(`Workflow status changed to ${newStatus.replace('_', ' ')}`);
      await loadData();
    } catch (err: any) {
      toast.error(err.message || "Failed to update status");
    }
  };

  const handleAssignManager = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRequest || !assignManagerId) return;
    try {
      await apiClient.maintenance.assignManager(selectedRequest.id, assignManagerId);
      toast.success("Manager assigned to ticket");
      setIsAssignOpen(false);
      await loadData();
    } catch (err: any) {
      toast.error(err.message || "Failed to assign manager");
    }
  };

  const handleAddNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRequest || !noteText.trim()) return;
    try {
      await apiClient.maintenance.addNote(selectedRequest.id, noteText);
      toast.success("Internal note added");
      setNoteText("");
      await loadData();
    } catch (err: any) {
      toast.error(err.message || "Failed to add note");
    }
  };

  const getPriorityBadge = (p: string) => {
    switch (p) {
      case "urgent":
        return <Badge variant="destructive" className="capitalize text-[10px]">Urgent</Badge>;
      case "high":
        return <Badge className="bg-amber-500/15 text-amber-700 dark:text-amber-400 border-amber-500/30 capitalize text-[10px]">High</Badge>;
      case "medium":
        return <Badge variant="secondary" className="capitalize text-[10px]">Medium</Badge>;
      default:
        return <Badge variant="outline" className="capitalize text-[10px]">Low</Badge>;
    }
  };

  const getStatusBadge = (s: string) => {
    switch (s) {
      case "open":
        return <Badge variant="outline" className="border-blue-500 text-blue-600 dark:text-blue-400 capitalize text-[10px]">Open</Badge>;
      case "assigned":
        return <Badge className="bg-purple-500/15 text-purple-700 dark:text-purple-400 border-purple-500/30 capitalize text-[10px]">Assigned</Badge>;
      case "in_progress":
        return <Badge className="bg-amber-500/15 text-amber-700 dark:text-amber-400 border-amber-500/30 capitalize text-[10px]">In Progress</Badge>;
      case "completed":
        return <Badge className="bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-emerald-500/30 capitalize text-[10px]">Completed</Badge>;
      default:
        return <Badge variant="secondary">{s}</Badge>;
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight md:text-3xl">
              Maintenance Request Workflow
            </h1>
            <p className="text-muted-foreground text-sm">
              Track requests through Open ➔ Assigned ➔ In Progress ➔ Completed pipeline.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-36 h-9 text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Statuses</SelectItem>
                <SelectItem value="open">Open</SelectItem>
                <SelectItem value="assigned">Assigned</SelectItem>
                <SelectItem value="in_progress">In Progress</SelectItem>
                <SelectItem value="completed">Completed</SelectItem>
              </SelectContent>
            </Select>
            <Button size="sm" className="gap-2" onClick={() => setIsCreateOpen(true)}>
              <Plus className="h-4 w-4" /> New Ticket
            </Button>
          </div>
        </div>

        {/* 2-COLUMN VIEW: LIST ON LEFT, DETAIL & WORKFLOW ON RIGHT */}
        <div className="grid gap-6 lg:grid-cols-12">
          {/* LEFT: Tickets list */}
          <div className="lg:col-span-5 space-y-3">
            <h2 className="text-xs font-semibold uppercase text-muted-foreground">
              Tickets ({requests.length})
            </h2>
            {requests.map((r) => {
              const isSelected = selectedRequest?.id === r.id;
              return (
                <Card
                  key={r.id}
                  onClick={() => setSelectedRequest(r)}
                  className={`cursor-pointer transition-all hover:border-primary/50 ${
                    isSelected ? "border-primary ring-1 ring-primary/40 bg-card" : "border-border/60"
                  }`}
                >
                  <CardHeader className="p-3.5 pb-2">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <CardTitle className="text-sm font-semibold">{r.title}</CardTitle>
                        <CardDescription className="text-xs mt-0.5">
                          {(r.propertyId as any)?.name} • Unit {(r.unitId as any)?.unitNumber || "Common Area"}
                        </CardDescription>
                      </div>
                      <div className="flex flex-col items-end gap-1">
                        {getStatusBadge(r.status)}
                        {getPriorityBadge(r.priority)}
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="p-3.5 pt-1 text-xs">
                    <p className="text-muted-foreground line-clamp-2">{r.description}</p>
                    <div className="flex items-center justify-between text-[11px] text-muted-foreground border-t pt-2 mt-2">
                      <span>By: {(r.tenantId as any)?.name || "Tenant"}</span>
                      <span>Assigned: {(r.assignedManagerId as any)?.name || "Unassigned"}</span>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          {/* RIGHT: Ticket Details, Workflow Status Controls, and Internal Notes */}
          <div className="lg:col-span-7">
            {selectedRequest ? (
              <Card className="border-border/60 shadow-sm space-y-6">
                <CardHeader className="pb-3 border-b">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <CardTitle className="text-xl font-bold">{selectedRequest.title}</CardTitle>
                        {getStatusBadge(selectedRequest.status)}
                      </div>
                      <CardDescription className="text-xs mt-1">
                        Category: <strong className="capitalize">{selectedRequest.category}</strong> • Submitted:{" "}
                        {new Date(selectedRequest.createdAt).toLocaleString()}
                      </CardDescription>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        className="text-xs gap-1"
                        onClick={() => setIsAssignOpen(true)}
                      >
                        <UserPlus className="h-3.5 w-3.5" /> Assign Manager
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-6">
                  {/* WORKFLOW PIPELINE PROGRESS BAR */}
                  <div>
                    <Label className="text-xs uppercase text-muted-foreground block mb-2 font-semibold">
                      Workflow Pipeline Stage
                    </Label>
                    <div className="grid grid-cols-4 gap-1.5 p-1.5 rounded-lg border bg-muted/20 text-center text-xs">
                      {["open", "assigned", "in_progress", "completed"].map((st) => {
                        const isCurrent = selectedRequest.status === st;
                        return (
                          <Button
                            key={st}
                            size="sm"
                            variant={isCurrent ? "default" : "ghost"}
                            className="h-8 text-xs capitalize truncate"
                            onClick={() => handleStatusChange(selectedRequest.id, st)}
                          >
                            {st.replace('_', ' ')}
                          </Button>
                        );
                      })}
                    </div>
                  </div>

                  {/* DETAILS & ATTACHMENTS */}
                  <div className="rounded-lg border p-4 bg-muted/10 space-y-3 text-xs">
                    <div>
                      <span className="font-semibold text-muted-foreground uppercase text-[10px] block">Description</span>
                      <p className="text-sm mt-0.5 leading-relaxed">{selectedRequest.description}</p>
                    </div>

                    <div className="grid grid-cols-2 gap-4 border-t pt-3">
                      <div>
                        <span className="font-semibold text-muted-foreground text-[10px] block">Tenant Contact</span>
                        <p className="font-medium text-sm">{(selectedRequest.tenantId as any)?.name}</p>
                        <p className="text-muted-foreground">{(selectedRequest.tenantId as any)?.email}</p>
                        <p className="text-muted-foreground">{(selectedRequest.tenantId as any)?.phone || "No phone"}</p>
                      </div>
                      <div>
                        <span className="font-semibold text-muted-foreground text-[10px] block">Assigned Property Manager</span>
                        <p className="font-medium text-sm">
                          {(selectedRequest.assignedManagerId as any)?.name || "Unassigned"}
                        </p>
                        <p className="text-muted-foreground">
                          {(selectedRequest.assignedManagerId as any)?.email || "Pending assignment"}
                        </p>
                      </div>
                    </div>

                    {/* Completion Timestamp */}
                    {selectedRequest.completedAt && (
                      <div className="border-t pt-3 flex items-center gap-2 text-emerald-600 font-semibold">
                        <CheckCircle className="h-4 w-4" />
                        <span>Work completed on: {new Date(selectedRequest.completedAt).toLocaleString()}</span>
                      </div>
                    )}

                    {/* Photos */}
                    {selectedRequest.images && selectedRequest.images.length > 0 && (
                      <div className="border-t pt-3">
                        <span className="font-semibold text-muted-foreground text-[10px] block mb-2">Photos / Attachments</span>
                        <div className="flex gap-2 overflow-x-auto pb-1">
                          {selectedRequest.images.map((img, idx) => (
                            <a key={idx} href={img} target="_blank" rel="noopener noreferrer">
                              <img
                                src={img}
                                alt="Attachment"
                                className="h-20 w-24 object-cover rounded-md border hover:opacity-90 transition-opacity"
                              />
                            </a>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* INTERNAL NOTES THREAD */}
                  <div className="space-y-3">
                    <h3 className="text-xs font-semibold uppercase text-muted-foreground flex items-center gap-1.5">
                      <MessageSquare className="h-3.5 w-3.5" /> Internal Operations Notes (Staff Only)
                    </h3>

                    <div className="space-y-2 max-h-[220px] overflow-y-auto pr-1">
                      {(!selectedRequest.internalNotes || selectedRequest.internalNotes.length === 0) ? (
                        <p className="text-xs text-muted-foreground italic py-3 text-center border rounded">
                          No internal notes added yet.
                        </p>
                      ) : (
                        selectedRequest.internalNotes.map((note: any, i: number) => (
                          <div key={i} className="rounded-lg border p-3 bg-card/80 text-xs space-y-1">
                            <div className="flex items-center justify-between text-muted-foreground text-[10px]">
                              <span className="font-semibold text-foreground">{note.authorName}</span>
                              <span>{new Date(note.createdAt).toLocaleString([], { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })}</span>
                            </div>
                            <p>{note.text}</p>
                          </div>
                        ))
                      )}
                    </div>

                    <form onSubmit={handleAddNote} className="flex gap-2 pt-1">
                      <Input
                        placeholder="Add an internal note or vendor update..."
                        value={noteText}
                        onChange={(e) => setNoteText(e.target.value)}
                        className="text-xs"
                      />
                      <Button type="submit" size="sm" className="gap-1">
                        <Send className="h-3.5 w-3.5" /> Note
                      </Button>
                    </form>
                  </div>
                </CardContent>
              </Card>
            ) : (
              <div className="rounded-lg border border-dashed p-12 text-center text-muted-foreground">
                Select a maintenance ticket from the list to view full details and workflow.
              </div>
            )}
          </div>
        </div>
      </div>

      {/* CREATE TICKET DIALOG */}
      <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Submit Maintenance Request</DialogTitle>
            <DialogDescription>Submit a new issue or repair request.</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleCreateRequest} className="space-y-4 py-2">
            <div className="space-y-2">
              <Label>Property</Label>
              <Select
                value={createForm.propertyId}
                onValueChange={(val) => setCreateForm({ ...createForm, propertyId: val })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select property" />
                </SelectTrigger>
                <SelectContent>
                  {properties.map((p) => (
                    <SelectItem key={p.id} value={p.id}>
                      {p.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Issue Title</Label>
              <Input
                placeholder="e.g. Water dripping from bathroom ceiling"
                value={createForm.title}
                onChange={(e) => setCreateForm({ ...createForm, title: e.target.value })}
                required
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label>Category</Label>
                <Select
                  value={createForm.category}
                  onValueChange={(val) => setCreateForm({ ...createForm, category: val })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="plumbing">Plumbing</SelectItem>
                    <SelectItem value="electrical">Electrical</SelectItem>
                    <SelectItem value="hvac">HVAC / Cooling</SelectItem>
                    <SelectItem value="appliance">Appliance</SelectItem>
                    <SelectItem value="structural">Structural</SelectItem>
                    <SelectItem value="other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1">
                <Label>Priority</Label>
                <Select
                  value={createForm.priority}
                  onValueChange={(val) => setCreateForm({ ...createForm, priority: val })}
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
                placeholder="Provide detailed description of the problem..."
                value={createForm.description}
                onChange={(e) => setCreateForm({ ...createForm, description: e.target.value })}
                required
              />
            </div>
            <div className="space-y-2">
              <Label>Photo / Attachment URL (Optional)</Label>
              <Input
                placeholder="https://example.com/image.jpg"
                onBlur={(e) => {
                  if (e.target.value) {
                    setCreateForm({ ...createForm, images: [e.target.value] });
                  }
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

      {/* ASSIGN MANAGER DIALOG */}
      <Dialog open={isAssignOpen} onOpenChange={setIsAssignOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Assign Manager to Ticket</DialogTitle>
            <DialogDescription>Assign a property staff manager responsible for handling this work order.</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleAssignManager} className="space-y-4 py-2">
            <div className="space-y-2">
              <Label>Select Staff Member</Label>
              <Select
                value={assignManagerId}
                onValueChange={(val) => setAssignManagerId(val)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Choose manager" />
                </SelectTrigger>
                <SelectContent>
                  {managers.map((m) => (
                    <SelectItem key={m.id} value={m.id}>
                      {m.name} ({m.email})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <DialogFooter>
              <Button type="button" variant="ghost" onClick={() => setIsAssignOpen(false)}>
                Cancel
              </Button>
              <Button type="submit">Assign Manager</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  );
}

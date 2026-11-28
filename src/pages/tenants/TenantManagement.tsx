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
import type { Lease, Property, Unit, UnitAssignment, User } from "@/types";
import {
  Users,
  FileText,
  UserCheck,
  ArrowRightLeft,
  History,
  Phone,
  Mail,
  ShieldAlert,
  Upload,
  Plus,
  Calendar,
} from "lucide-react";
import { toast } from "sonner";

export default function TenantManagement() {
  const [leases, setLeases] = useState<Lease[]>([]);
  const [assignments, setAssignments] = useState<UnitAssignment[]>([]);
  const [properties, setProperties] = useState<Property[]>([]);
  const [availableUnits, setAvailableUnits] = useState<Unit[]>([]);
  const [tenantsList, setTenantsList] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);

  // Dialogs
  const [isAssignOpen, setIsAssignOpen] = useState(false);
  const [isMoveOpen, setIsMoveOpen] = useState(false);
  const [isCreateLeaseOpen, setIsCreateLeaseOpen] = useState(false);
  const [isUploadDocOpen, setIsUploadDocOpen] = useState(false);
  const [selectedLeaseId, setSelectedLeaseId] = useState<string>("");

  // Assign form
  const [assignForm, setAssignForm] = useState({
    tenantId: "",
    propertyId: "",
    unitId: "",
    notes: "",
  });

  // Move form
  const [moveForm, setMoveForm] = useState({
    tenantId: "",
    currentUnitId: "",
    newUnitId: "",
    moveDate: new Date().toISOString().split("T")[0],
    notes: "",
  });

  // Lease form
  const [leaseForm, setLeaseForm] = useState({
    propertyId: "",
    unitId: "",
    tenantId: "",
    startDate: new Date().toISOString().split("T")[0],
    endDate: new Date(new Date().setFullYear(new Date().getFullYear() + 1))
      .toISOString()
      .split("T")[0],
    monthlyRent: 2000,
    securityDeposit: 2000,
  });

  // Doc form
  const [docForm, setDocForm] = useState({
    name: "Executed_Lease_Agreement.pdf",
    url: "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf",
  });

  const loadData = async () => {
    try {
      const user = await apiClient.auth.me();
      const orgId = user.currentOrganizationId;

      const [leasesRes, assignRes, propsRes] = await Promise.all([
        apiClient.tenants.getLeases(orgId ? { organizationId: orgId } : {}),
        apiClient.tenants.assignments(),
        apiClient.properties.list(orgId ? { organizationId: orgId } : {}),
      ]);

      setLeases(leasesRes || []);
      setAssignments(assignRes || []);
      setProperties(propsRes.data || []);

      // Extract tenants from org or assignments
      const tenants: User[] = [];
      leasesRes.forEach((l: any) => {
        if (l.tenantId && typeof l.tenantId === "object" && !tenants.some((t) => t.id === l.tenantId.id)) {
          tenants.push(l.tenantId);
        }
      });
      setTenantsList(tenants);
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handlePropertySelectForUnits = async (propertyId: string) => {
    try {
      const unitsRes = await apiClient.properties.listUnits(propertyId);
      setAvailableUnits(unitsRes || []);
    } catch {
      // ignore
    }
  };

  const handleAssignTenant = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiClient.tenants.assign(assignForm);
      toast.success("Tenant successfully assigned to unit");
      setIsAssignOpen(false);
      await loadData();
    } catch (err: any) {
      toast.error(err.message || "Failed to assign tenant");
    }
  };

  const handleMoveTenant = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiClient.tenants.move(moveForm.tenantId, moveForm.currentUnitId, {
        newUnitId: moveForm.newUnitId,
        moveDate: moveForm.moveDate,
        notes: moveForm.notes,
      });
      toast.success("Tenant successfully moved to new unit");
      setIsMoveOpen(false);
      await loadData();
    } catch (err: any) {
      toast.error(err.message || "Failed to move tenant");
    }
  };

  const handleCreateLease = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const user = await apiClient.auth.me();
      await apiClient.tenants.createLease({
        ...leaseForm,
        organizationId: user.currentOrganizationId,
      });
      toast.success("Lease agreement created");
      setIsCreateLeaseOpen(false);
      await loadData();
    } catch (err: any) {
      toast.error(err.message || "Failed to create lease");
    }
  };

  const handleUploadDocument = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiClient.tenants.uploadLeaseDoc(selectedLeaseId, docForm);
      toast.success("Document attached to lease");
      setIsUploadDocOpen(false);
      await loadData();
    } catch (err: any) {
      toast.error(err.message || "Failed to upload document");
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight md:text-3xl">
              Tenants & Lease Management
            </h1>
            <p className="text-muted-foreground text-sm">
              Tenant profiles, emergency contacts, unit assignments, and lease agreements.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button size="sm" variant="outline" className="gap-2" onClick={() => setIsAssignOpen(true)}>
              <UserCheck className="h-4 w-4" /> Assign Unit
            </Button>
            <Button size="sm" className="gap-2" onClick={() => setIsCreateLeaseOpen(true)}>
              <Plus className="h-4 w-4" /> Create Lease
            </Button>
          </div>
        </div>

        {/* TABS: TENANT DIRECTORY / ACTIVE LEASES / ASSIGNMENT HISTORY */}
        <Tabs defaultValue="leases" className="w-full">
          <TabsList className="grid w-full sm:w-[420px] grid-cols-3">
            <TabsTrigger value="leases">Leases ({leases.length})</TabsTrigger>
            <TabsTrigger value="tenants">Profiles ({tenantsList.length})</TabsTrigger>
            <TabsTrigger value="history">History ({assignments.length})</TabsTrigger>
          </TabsList>

          {/* LEASES TAB */}
          <TabsContent value="leases" className="pt-4">
            <div className="grid gap-4 md:grid-cols-2">
              {leases.map((lease: any) => (
                <Card key={lease.id} className="border-border/60 shadow-sm flex flex-col justify-between">
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between">
                      <div>
                        <CardTitle className="text-base">
                          {lease.tenantId?.name || "Tenant"}
                        </CardTitle>
                        <CardDescription className="text-xs mt-0.5">
                          {lease.propertyId?.name} • Unit {lease.unitId?.unitNumber || "N/A"}
                        </CardDescription>
                      </div>
                      <Badge variant={lease.status === "active" ? "default" : "secondary"} className="capitalize text-[10px]">
                        {lease.status}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="grid grid-cols-2 gap-2 text-xs border-t pt-3">
                      <div>
                        <span className="text-muted-foreground block text-[10px]">Term</span>
                        <span className="font-semibold">
                          {new Date(lease.startDate).toLocaleDateString()} - {new Date(lease.endDate).toLocaleDateString()}
                        </span>
                      </div>
                      <div>
                        <span className="text-muted-foreground block text-[10px]">Monthly Rent</span>
                        <span className="font-semibold text-emerald-600">
                          ${lease.monthlyRent?.toLocaleString()}/mo
                        </span>
                      </div>
                    </div>

                    <div className="text-xs text-muted-foreground flex items-center justify-between border-t pt-2">
                      <span>Deposit: ${lease.securityDeposit?.toLocaleString()}</span>
                      <span>{lease.documents?.length || 0} Attached Docs</span>
                    </div>

                    {/* Attached Documents List */}
                    {lease.documents && lease.documents.length > 0 && (
                      <div className="space-y-1.5 pt-1">
                        {lease.documents.map((doc: any, i: number) => (
                          <a
                            key={i}
                            href={doc.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center gap-1.5 text-xs text-primary hover:underline"
                          >
                            <FileText className="h-3.5 w-3.5" />
                            <span className="truncate">{doc.name}</span>
                          </a>
                        ))}
                      </div>
                    )}

                    <div className="flex justify-between items-center pt-2">
                      <Button
                        size="sm"
                        variant="outline"
                        className="text-xs h-7 gap-1"
                        onClick={() => {
                          setSelectedLeaseId(lease.id);
                          setIsUploadDocOpen(true);
                        }}
                      >
                        <Upload className="h-3 w-3" /> Attach Document
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        className="text-xs h-7 gap-1"
                        onClick={() => {
                          setMoveForm({
                            ...moveForm,
                            tenantId: lease.tenantId?.id || lease.tenantId,
                            currentUnitId: lease.unitId?.id || lease.unitId,
                          });
                          setIsMoveOpen(true);
                        }}
                      >
                        <ArrowRightLeft className="h-3 w-3" /> Move Tenant
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          {/* TENANT PROFILES TAB */}
          <TabsContent value="tenants" className="pt-4">
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {tenantsList.map((tenant: any) => (
                <Card key={tenant.id} className="border-border/60 shadow-sm">
                  <CardHeader className="pb-2">
                    <div className="flex items-center gap-3">
                      {tenant.avatar ? (
                        <img src={tenant.avatar} alt={tenant.name} className="h-10 w-10 rounded-full object-cover border" />
                      ) : (
                        <div className="h-10 w-10 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold">
                          {tenant.name?.charAt(0)}
                        </div>
                      )}
                      <div>
                        <CardTitle className="text-base">{tenant.name}</CardTitle>
                        <p className="text-xs text-muted-foreground">{tenant.email}</p>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-3 pt-2 text-xs">
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Phone className="h-3.5 w-3.5" />
                      <span>{tenant.phone || "No phone registered"}</span>
                    </div>

                    {tenant.bio && (
                      <p className="text-xs text-muted-foreground bg-muted/30 p-2 rounded">
                        "{tenant.bio}"
                      </p>
                    )}

                    {/* Emergency Contact */}
                    <div className="rounded-lg border border-amber-200/50 bg-amber-500/5 p-2.5">
                      <div className="flex items-center gap-1.5 font-semibold text-amber-700 dark:text-amber-400 mb-1">
                        <ShieldAlert className="h-3.5 w-3.5" />
                        <span>Emergency Contact</span>
                      </div>
                      <p className="text-xs">
                        <strong>{tenant.emergencyContact?.name || "None listed"}</strong> ({tenant.emergencyContact?.relationship || "N/A"})
                      </p>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        {tenant.emergencyContact?.phone || "No emergency phone"}
                      </p>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          {/* HISTORICAL ASSIGNMENTS TAB */}
          <TabsContent value="history" className="pt-4">
            <Card className="border-border/60 shadow-sm">
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <History className="h-4 w-4 text-primary" /> Tenant Assignment Timeline
                </CardTitle>
                <CardDescription>Chronological log of past and active unit allocations.</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {assignments.map((a: any) => (
                    <div key={a.id} className="flex items-center justify-between border-b pb-3 last:border-0">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-sm">{a.tenantId?.name || "Tenant"}</span>
                          <Badge variant={a.status === "active" ? "default" : "secondary"} className="capitalize text-[10px]">
                            {a.status}
                          </Badge>
                        </div>
                        <p className="text-xs text-muted-foreground mt-0.5">
                          {a.propertyId?.name} • Unit {a.unitId?.unitNumber || "N/A"}
                        </p>
                        {a.notes && <p className="text-[11px] text-muted-foreground italic mt-0.5">{a.notes}</p>}
                      </div>
                      <div className="text-right text-xs">
                        <span className="font-medium">
                          {new Date(a.startDate).toLocaleDateString()}
                          {a.endDate ? ` - ${new Date(a.endDate).toLocaleDateString()}` : " (Current)"}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>

      {/* ASSIGN TENANT DIALOG */}
      <Dialog open={isAssignOpen} onOpenChange={setIsAssignOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Assign Tenant to Unit</DialogTitle>
            <DialogDescription>Assign a tenant to an available unit in your portfolio.</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleAssignTenant} className="space-y-4 py-2">
            <div className="space-y-2">
              <Label>Select Tenant</Label>
              <Select
                value={assignForm.tenantId}
                onValueChange={(val) => setAssignForm({ ...assignForm, tenantId: val })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Choose tenant" />
                </SelectTrigger>
                <SelectContent>
                  {tenantsList.map((t) => (
                    <SelectItem key={t.id} value={t.id}>
                      {t.name} ({t.email})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Select Property</Label>
              <Select
                value={assignForm.propertyId}
                onValueChange={(val) => {
                  setAssignForm({ ...assignForm, propertyId: val, unitId: "" });
                  handlePropertySelectForUnits(val);
                }}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Choose property" />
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
              <Label>Select Unit</Label>
              <Select
                value={assignForm.unitId}
                onValueChange={(val) => setAssignForm({ ...assignForm, unitId: val })}
                disabled={!assignForm.propertyId}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Choose unit" />
                </SelectTrigger>
                <SelectContent>
                  {availableUnits.map((u) => (
                    <SelectItem key={u.id} value={u.id}>
                      Unit {u.unitNumber} ({u.status} - ${u.rentAmount}/mo)
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Assignment Notes (Optional)</Label>
              <Input
                placeholder="e.g. Standard 1-year tenancy"
                value={assignForm.notes}
                onChange={(e) => setAssignForm({ ...assignForm, notes: e.target.value })}
              />
            </div>
            <DialogFooter>
              <Button type="button" variant="ghost" onClick={() => setIsAssignOpen(false)}>
                Cancel
              </Button>
              <Button type="submit">Assign Unit</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* MOVE TENANT DIALOG */}
      <Dialog open={isMoveOpen} onOpenChange={setIsMoveOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Move Tenant to New Unit</DialogTitle>
            <DialogDescription>
              Transfers the tenant to a new unit, vacating their current unit and archiving the previous assignment.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleMoveTenant} className="space-y-4 py-2">
            <div className="space-y-2">
              <Label>Target Property</Label>
              <Select onValueChange={(val) => handlePropertySelectForUnits(val)}>
                <SelectTrigger>
                  <SelectValue placeholder="Select destination property" />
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
              <Label>New Destination Unit</Label>
              <Select
                value={moveForm.newUnitId}
                onValueChange={(val) => setMoveForm({ ...moveForm, newUnitId: val })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select new unit" />
                </SelectTrigger>
                <SelectContent>
                  {availableUnits.map((u) => (
                    <SelectItem key={u.id} value={u.id}>
                      Unit {u.unitNumber} ({u.status} - ${u.rentAmount}/mo)
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Transfer Date</Label>
              <Input
                type="date"
                value={moveForm.moveDate}
                onChange={(e) => setMoveForm({ ...moveForm, moveDate: e.target.value })}
                required
              />
            </div>
            <DialogFooter>
              <Button type="button" variant="ghost" onClick={() => setIsMoveOpen(false)}>
                Cancel
              </Button>
              <Button type="submit">Execute Move</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* CREATE LEASE DIALOG */}
      <Dialog open={isCreateLeaseOpen} onOpenChange={setIsCreateLeaseOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Create Lease Agreement</DialogTitle>
            <DialogDescription>Draft a binding lease agreement for tenant and unit.</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleCreateLease} className="space-y-4 py-2">
            <div className="space-y-2">
              <Label>Tenant</Label>
              <Select
                value={leaseForm.tenantId}
                onValueChange={(val) => setLeaseForm({ ...leaseForm, tenantId: val })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select tenant" />
                </SelectTrigger>
                <SelectContent>
                  {tenantsList.map((t) => (
                    <SelectItem key={t.id} value={t.id}>
                      {t.name} ({t.email})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Property</Label>
              <Select
                value={leaseForm.propertyId}
                onValueChange={(val) => {
                  setLeaseForm({ ...leaseForm, propertyId: val, unitId: "" });
                  handlePropertySelectForUnits(val);
                }}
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
              <Label>Unit</Label>
              <Select
                value={leaseForm.unitId}
                onValueChange={(val) => {
                  const unit = availableUnits.find((u) => u.id === val);
                  setLeaseForm({
                    ...leaseForm,
                    unitId: val,
                    monthlyRent: unit?.rentAmount || leaseForm.monthlyRent,
                  });
                }}
                disabled={!leaseForm.propertyId}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select unit" />
                </SelectTrigger>
                <SelectContent>
                  {availableUnits.map((u) => (
                    <SelectItem key={u.id} value={u.id}>
                      Unit {u.unitNumber} (${u.rentAmount}/mo)
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label>Start Date</Label>
                <Input
                  type="date"
                  value={leaseForm.startDate}
                  onChange={(e) => setLeaseForm({ ...leaseForm, startDate: e.target.value })}
                  required
                />
              </div>
              <div className="space-y-1">
                <Label>End Date</Label>
                <Input
                  type="date"
                  value={leaseForm.endDate}
                  onChange={(e) => setLeaseForm({ ...leaseForm, endDate: e.target.value })}
                  required
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label>Monthly Rent ($)</Label>
                <Input
                  type="number"
                  value={leaseForm.monthlyRent}
                  onChange={(e) => setLeaseForm({ ...leaseForm, monthlyRent: +e.target.value })}
                  required
                />
              </div>
              <div className="space-y-1">
                <Label>Security Deposit ($)</Label>
                <Input
                  type="number"
                  value={leaseForm.securityDeposit}
                  onChange={(e) => setLeaseForm({ ...leaseForm, securityDeposit: +e.target.value })}
                  required
                />
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="ghost" onClick={() => setIsCreateLeaseOpen(false)}>
                Cancel
              </Button>
              <Button type="submit">Create Lease</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* UPLOAD DOCUMENT DIALOG */}
      <Dialog open={isUploadDocOpen} onOpenChange={setIsUploadDocOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Attach Lease Document</DialogTitle>
            <DialogDescription>Attach executed contract PDF or signed lease annexure.</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleUploadDocument} className="space-y-4 py-2">
            <div className="space-y-2">
              <Label>Document Name</Label>
              <Input
                value={docForm.name}
                onChange={(e) => setDocForm({ ...docForm, name: e.target.value })}
                required
              />
            </div>
            <div className="space-y-2">
              <Label>Document URL</Label>
              <Input
                value={docForm.url}
                onChange={(e) => setDocForm({ ...docForm, url: e.target.value })}
                required
              />
            </div>
            <DialogFooter>
              <Button type="button" variant="ghost" onClick={() => setIsUploadDocOpen(false)}>
                Cancel
              </Button>
              <Button type="submit">Upload Document</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  );
}

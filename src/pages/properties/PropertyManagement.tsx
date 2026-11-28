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
import type { Building, Property, Unit } from "@/types";
import {
  Building2,
  Plus,
  Archive,
  Edit,
  DoorOpen,
  Home,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Layers,
  MapPin,
} from "lucide-react";
import { toast } from "sonner";

export default function PropertyManagement() {
  const [properties, setProperties] = useState<Property[]>([]);
  const [selectedProperty, setSelectedProperty] = useState<Property | null>(null);
  const [buildings, setBuildings] = useState<Building[]>([]);
  const [units, setUnits] = useState<Unit[]>([]);
  const [loading, setLoading] = useState(true);

  // Filter
  const [statusFilter, setStatusFilter] = useState<string>("active");

  // Dialogs
  const [isAddPropOpen, setIsAddPropOpen] = useState(false);
  const [isEditPropOpen, setIsEditPropOpen] = useState(false);
  const [isAddBuildingOpen, setIsAddBuildingOpen] = useState(false);
  const [isAddUnitOpen, setIsAddUnitOpen] = useState(false);
  const [isEditUnitOpen, setIsEditUnitOpen] = useState(false);
  const [selectedUnit, setSelectedUnit] = useState<Unit | null>(null);

  // Property Form State
  const [propForm, setPropForm] = useState({
    name: "",
    address: "",
    city: "San Francisco",
    state: "CA",
    zipCode: "94105",
    type: "apartment",
    bedrooms: 2,
    bathrooms: 2,
    rent: 2500,
    description: "",
  });

  // Building Form State
  const [buildingForm, setBuildingForm] = useState({
    name: "",
    description: "",
    totalFloors: 3,
  });

  // Unit Form State
  const [unitForm, setUnitForm] = useState({
    buildingId: "",
    unitNumber: "",
    floor: 1,
    bedrooms: 1,
    bathrooms: 1,
    squareFeet: 750,
    rentAmount: 2000,
    status: "vacant" as "vacant" | "occupied" | "maintenance",
    description: "",
  });

  const loadProperties = async () => {
    try {
      const res = await apiClient.properties.list({ status: statusFilter });
      setProperties(res.data || []);
      if (res.data?.length > 0 && !selectedProperty) {
        selectPropertyDetails(res.data[0]);
      }
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  };

  const selectPropertyDetails = async (prop: Property) => {
    setSelectedProperty(prop);
    try {
      const details = await apiClient.properties.get(prop.id);
      setBuildings(details.buildings || []);
      setUnits(details.units || []);
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    loadProperties();
  }, [statusFilter]);

  // Handlers
  const handleCreateProperty = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiClient.properties.create(propForm);
      toast.success("Property created successfully");
      setIsAddPropOpen(false);
      setPropForm({
        name: "",
        address: "",
        city: "San Francisco",
        state: "CA",
        zipCode: "94105",
        type: "apartment",
        bedrooms: 2,
        bathrooms: 2,
        rent: 2500,
        description: "",
      });
      await loadProperties();
    } catch (err: any) {
      toast.error(err.message || "Failed to create property");
    }
  };

  const handleArchiveProperty = async (id: string) => {
    if (!confirm("Are you sure you want to archive this property?")) return;
    try {
      await apiClient.properties.archive(id);
      toast.success("Property archived");
      await loadProperties();
    } catch (err: any) {
      toast.error(err.message || "Failed to archive property");
    }
  };

  const handleCreateBuilding = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProperty) return;
    try {
      await apiClient.properties.createBuilding(selectedProperty.id, buildingForm);
      toast.success("Building added to property");
      setIsAddBuildingOpen(false);
      setBuildingForm({ name: "", description: "", totalFloors: 3 });
      await selectPropertyDetails(selectedProperty);
    } catch (err: any) {
      toast.error(err.message || "Failed to add building");
    }
  };

  const handleCreateUnit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProperty) return;
    try {
      await apiClient.properties.createUnit(selectedProperty.id, {
        ...unitForm,
        buildingId: unitForm.buildingId || undefined,
      });
      toast.success(`Unit ${unitForm.unitNumber} created`);
      setIsAddUnitOpen(false);
      setUnitForm({
        buildingId: "",
        unitNumber: "",
        floor: 1,
        bedrooms: 1,
        bathrooms: 1,
        squareFeet: 750,
        rentAmount: 2000,
        status: "vacant",
        description: "",
      });
      await selectPropertyDetails(selectedProperty);
    } catch (err: any) {
      toast.error(err.message || "Failed to create unit");
    }
  };

  const handleUpdateUnitStatus = async (unitId: string, status: "vacant" | "occupied" | "maintenance") => {
    try {
      await apiClient.properties.updateUnit(unitId, { status });
      toast.success(`Unit status updated to ${status}`);
      if (selectedProperty) {
        await selectPropertyDetails(selectedProperty);
      }
    } catch (err: any) {
      toast.error(err.message || "Failed to update unit status");
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "occupied":
        return <Badge className="bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-emerald-500/30">Occupied</Badge>;
      case "vacant":
        return <Badge className="bg-blue-500/15 text-blue-700 dark:text-blue-400 border-blue-500/30">Vacant</Badge>;
      case "maintenance":
        return <Badge className="bg-amber-500/15 text-amber-700 dark:text-amber-400 border-amber-500/30">Maintenance</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Title & Actions */}
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight md:text-3xl">
              Properties, Buildings & Units
            </h1>
            <p className="text-muted-foreground text-sm">
              Comprehensive hierarchy management: Properties ➔ Buildings ➔ Units.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-32 h-9 text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="archived">Archived</SelectItem>
              </SelectContent>
            </Select>
            <Button size="sm" className="gap-2" onClick={() => setIsAddPropOpen(true)}>
              <Plus className="h-4 w-4" /> Add Property
            </Button>
          </div>
        </div>

        {/* 2-COLUMN VIEW: PROPERTIES LIST ON LEFT, DETAIL (BUILDINGS + UNITS) ON RIGHT */}
        <div className="grid gap-6 lg:grid-cols-12">
          {/* LEFT: Properties cards */}
          <div className="lg:col-span-4 space-y-4">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
              Properties ({properties.length})
            </h2>
            {properties.map((prop) => {
              const isSelected = selectedProperty?.id === prop.id;
              return (
                <Card
                  key={prop.id}
                  onClick={() => selectPropertyDetails(prop)}
                  className={`cursor-pointer transition-all hover:border-primary/50 ${
                    isSelected ? "border-primary ring-1 ring-primary/40 bg-card" : "border-border/60"
                  }`}
                >
                  <CardHeader className="p-4 pb-2">
                    <div className="flex items-start justify-between">
                      <div>
                        <CardTitle className="text-base">{prop.name}</CardTitle>
                        <CardDescription className="text-xs flex items-center gap-1 mt-0.5">
                          <MapPin className="h-3 w-3" /> {prop.address}, {prop.city}
                        </CardDescription>
                      </div>
                      <Badge variant={prop.status === "active" ? "default" : "secondary"} className="capitalize text-[10px]">
                        {prop.status}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="p-4 pt-2">
                    <div className="grid grid-cols-3 gap-2 py-2 border-t text-center text-xs">
                      <div>
                        <span className="text-muted-foreground block text-[10px]">Units</span>
                        <span className="font-semibold">{prop.stats?.totalUnits ?? 0}</span>
                      </div>
                      <div>
                        <span className="text-muted-foreground block text-[10px]">Occupancy</span>
                        <span className="font-semibold text-emerald-600">{prop.stats?.occupancyRate ?? 0}%</span>
                      </div>
                      <div>
                        <span className="text-muted-foreground block text-[10px]">Type</span>
                        <span className="font-semibold capitalize truncate block">{prop.type}</span>
                      </div>
                    </div>
                    {prop.status === "active" && (
                      <div className="flex justify-end gap-1 pt-1">
                        <Button
                          size="sm"
                          variant="ghost"
                          className="h-7 text-xs text-muted-foreground hover:text-destructive"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleArchiveProperty(prop.id);
                          }}
                        >
                          <Archive className="h-3.5 w-3.5 mr-1" /> Archive
                        </Button>
                      </div>
                    )}
                  </CardContent>
                </Card>
              );
            })}
          </div>

          {/* RIGHT: Selected Property Detail (Buildings & Units) */}
          <div className="lg:col-span-8 space-y-6">
            {selectedProperty ? (
              <>
                <Card className="border-border/60 shadow-sm">
                  <CardHeader className="flex flex-row items-center justify-between pb-3">
                    <div>
                      <CardTitle className="text-xl flex items-center gap-2">
                        <Building2 className="h-5 w-5 text-primary" /> {selectedProperty.name}
                      </CardTitle>
                      <CardDescription className="text-xs mt-1">
                        {selectedProperty.address}, {selectedProperty.city}, {selectedProperty.state} {selectedProperty.zipCode}
                      </CardDescription>
                    </div>
                    <div className="flex gap-2">
                      <Button size="sm" variant="outline" className="text-xs gap-1" onClick={() => setIsAddBuildingOpen(true)}>
                        <Layers className="h-3.5 w-3.5" /> Add Building
                      </Button>
                      <Button size="sm" className="text-xs gap-1" onClick={() => setIsAddUnitOpen(true)}>
                        <Plus className="h-3.5 w-3.5" /> Add Unit
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {/* BUILDINGS BAR */}
                    <div>
                      <h3 className="text-xs font-semibold uppercase text-muted-foreground mb-2 flex items-center gap-1">
                        <Layers className="h-3.5 w-3.5" /> Buildings on Property ({buildings.length})
                      </h3>
                      {buildings.length === 0 ? (
                        <div className="rounded-lg border border-dashed p-4 text-center text-xs text-muted-foreground">
                          No separate buildings added. Single property campus.
                        </div>
                      ) : (
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                          {buildings.map((b) => (
                            <div key={b.id} className="rounded-lg border p-3 bg-muted/20">
                              <p className="font-semibold text-sm">{b.name}</p>
                              <p className="text-xs text-muted-foreground mt-0.5">{b.totalFloors} Floors</p>
                              {b.description && (
                                <p className="text-xs text-muted-foreground mt-1 truncate">{b.description}</p>
                              )}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* UNITS TABLE / CARDS */}
                    <div>
                      <div className="flex items-center justify-between mb-3">
                        <h3 className="text-xs font-semibold uppercase text-muted-foreground flex items-center gap-1">
                          <DoorOpen className="h-3.5 w-3.5" /> Units List ({units.length})
                        </h3>
                      </div>

                      {units.length === 0 ? (
                        <div className="rounded-lg border border-dashed p-8 text-center text-xs text-muted-foreground">
                          No units registered yet under {selectedProperty.name}. Click "Add Unit" to create one.
                        </div>
                      ) : (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          {units.map((u: any) => (
                            <div
                              key={u.id}
                              className="rounded-lg border p-3.5 bg-card/60 flex flex-col justify-between space-y-3"
                            >
                              <div className="flex items-start justify-between">
                                <div>
                                  <div className="flex items-center gap-2">
                                    <span className="font-bold text-base">Unit {u.unitNumber}</span>
                                    {getStatusBadge(u.status)}
                                  </div>
                                  <p className="text-xs text-muted-foreground mt-1">
                                    Floor {u.floor} • {u.bedrooms} Bed, {u.bathrooms} Bath • {u.squareFeet} sqft
                                  </p>
                                </div>
                                <div className="text-right">
                                  <span className="font-bold text-sm text-foreground">
                                    ${u.rentAmount?.toLocaleString()}
                                  </span>
                                  <span className="text-[10px] text-muted-foreground block">/month</span>
                                </div>
                              </div>

                              <div className="pt-2 border-t flex items-center justify-between text-xs">
                                <span className="text-muted-foreground truncate">
                                  Tenant: {u.currentTenantId?.name || "None (Vacant)"}
                                </span>
                                <div className="flex gap-1">
                                  <Select
                                    value={u.status}
                                    onValueChange={(val: any) => handleUpdateUnitStatus(u.id, val)}
                                  >
                                    <SelectTrigger className="h-7 text-[11px] w-28">
                                      <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                      <SelectItem value="vacant">Vacant</SelectItem>
                                      <SelectItem value="occupied">Occupied</SelectItem>
                                      <SelectItem value="maintenance">Maintenance</SelectItem>
                                    </SelectContent>
                                  </Select>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </>
            ) : (
              <div className="rounded-lg border border-dashed p-12 text-center text-muted-foreground">
                Select a property on the left to view buildings and units.
              </div>
            )}
          </div>
        </div>
      </div>

      {/* CREATE PROPERTY DIALOG */}
      <Dialog open={isAddPropOpen} onOpenChange={setIsAddPropOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Add New Property</DialogTitle>
            <DialogDescription>Create a property in your current organization portfolio.</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleCreateProperty} className="space-y-4 py-2">
            <div className="space-y-2">
              <Label>Property Name</Label>
              <Input
                placeholder="e.g. Pacific Heights Complex"
                value={propForm.name}
                onChange={(e) => setPropForm({ ...propForm, name: e.target.value })}
                required
              />
            </div>
            <div className="space-y-2">
              <Label>Street Address</Label>
              <Input
                placeholder="1000 California St"
                value={propForm.address}
                onChange={(e) => setPropForm({ ...propForm, address: e.target.value })}
                required
              />
            </div>
            <div className="grid grid-cols-3 gap-2">
              <div className="space-y-1">
                <Label>City</Label>
                <Input
                  value={propForm.city}
                  onChange={(e) => setPropForm({ ...propForm, city: e.target.value })}
                  required
                />
              </div>
              <div className="space-y-1">
                <Label>State</Label>
                <Input
                  value={propForm.state}
                  onChange={(e) => setPropForm({ ...propForm, state: e.target.value })}
                  required
                />
              </div>
              <div className="space-y-1">
                <Label>ZIP Code</Label>
                <Input
                  value={propForm.zipCode}
                  onChange={(e) => setPropForm({ ...propForm, zipCode: e.target.value })}
                  required
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Type</Label>
              <Select
                value={propForm.type}
                onValueChange={(val) => setPropForm({ ...propForm, type: val })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="apartment">Apartment</SelectItem>
                  <SelectItem value="condo">Condo</SelectItem>
                  <SelectItem value="house">House</SelectItem>
                  <SelectItem value="townhouse">Townhouse</SelectItem>
                  <SelectItem value="commercial">Commercial</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <DialogFooter>
              <Button type="button" variant="ghost" onClick={() => setIsAddPropOpen(false)}>
                Cancel
              </Button>
              <Button type="submit">Create Property</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* CREATE BUILDING DIALOG */}
      <Dialog open={isAddBuildingOpen} onOpenChange={setIsAddBuildingOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add Building to {selectedProperty?.name}</DialogTitle>
            <DialogDescription>Define a tower, block, or building within this property.</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleCreateBuilding} className="space-y-4 py-2">
            <div className="space-y-2">
              <Label>Building Name</Label>
              <Input
                placeholder="e.g. Tower B / East Wing"
                value={buildingForm.name}
                onChange={(e) => setBuildingForm({ ...buildingForm, name: e.target.value })}
                required
              />
            </div>
            <div className="space-y-2">
              <Label>Total Floors</Label>
              <Input
                type="number"
                min="1"
                value={buildingForm.totalFloors}
                onChange={(e) => setBuildingForm({ ...buildingForm, totalFloors: +e.target.value })}
                required
              />
            </div>
            <div className="space-y-2">
              <Label>Description (Optional)</Label>
              <Input
                placeholder="Residential tower with gym"
                value={buildingForm.description}
                onChange={(e) => setBuildingForm({ ...buildingForm, description: e.target.value })}
              />
            </div>
            <DialogFooter>
              <Button type="button" variant="ghost" onClick={() => setIsAddBuildingOpen(false)}>
                Cancel
              </Button>
              <Button type="submit">Add Building</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* CREATE UNIT DIALOG */}
      <Dialog open={isAddUnitOpen} onOpenChange={setIsAddUnitOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Add Unit to {selectedProperty?.name}</DialogTitle>
            <DialogDescription>Specify unit details, rental rate, and initial status.</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleCreateUnit} className="space-y-4 py-2">
            {buildings.length > 0 && (
              <div className="space-y-2">
                <Label>Building</Label>
                <Select
                  value={unitForm.buildingId}
                  onValueChange={(val) => setUnitForm({ ...unitForm, buildingId: val })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select building (optional)" />
                  </SelectTrigger>
                  <SelectContent>
                    {buildings.map((b) => (
                      <SelectItem key={b.id} value={b.id}>
                        {b.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label>Unit Number</Label>
                <Input
                  placeholder="301"
                  value={unitForm.unitNumber}
                  onChange={(e) => setUnitForm({ ...unitForm, unitNumber: e.target.value })}
                  required
                />
              </div>
              <div className="space-y-1">
                <Label>Floor</Label>
                <Input
                  type="number"
                  value={unitForm.floor}
                  onChange={(e) => setUnitForm({ ...unitForm, floor: +e.target.value })}
                  required
                />
              </div>
            </div>
            <div className="grid grid-cols-3 gap-2">
              <div className="space-y-1">
                <Label>Bedrooms</Label>
                <Input
                  type="number"
                  min="0"
                  value={unitForm.bedrooms}
                  onChange={(e) => setUnitForm({ ...unitForm, bedrooms: +e.target.value })}
                  required
                />
              </div>
              <div className="space-y-1">
                <Label>Bathrooms</Label>
                <Input
                  type="number"
                  step="0.5"
                  min="0"
                  value={unitForm.bathrooms}
                  onChange={(e) => setUnitForm({ ...unitForm, bathrooms: +e.target.value })}
                  required
                />
              </div>
              <div className="space-y-1">
                <Label>Sq Ft</Label>
                <Input
                  type="number"
                  value={unitForm.squareFeet}
                  onChange={(e) => setUnitForm({ ...unitForm, squareFeet: +e.target.value })}
                  required
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label>Monthly Rent ($)</Label>
                <Input
                  type="number"
                  min="0"
                  value={unitForm.rentAmount}
                  onChange={(e) => setUnitForm({ ...unitForm, rentAmount: +e.target.value })}
                  required
                />
              </div>
              <div className="space-y-1">
                <Label>Status</Label>
                <Select
                  value={unitForm.status}
                  onValueChange={(val: any) => setUnitForm({ ...unitForm, status: val })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="vacant">Vacant</SelectItem>
                    <SelectItem value="occupied">Occupied</SelectItem>
                    <SelectItem value="maintenance">Maintenance</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="ghost" onClick={() => setIsAddUnitOpen(false)}>
                Cancel
              </Button>
              <Button type="submit">Create Unit</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  );
}

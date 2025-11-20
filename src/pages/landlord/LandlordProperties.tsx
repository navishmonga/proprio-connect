import { useState } from "react";
import { Header } from "@/components/layout/Header";
import { Sidebar } from "@/components/layout/Sidebar";
import { SidebarProvider, SidebarInset, SidebarTrigger } from "@/components/ui/sidebar";
import { Separator } from "@/components/ui/separator";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Building2, Plus, Upload, MapPin, Users } from "lucide-react";

export default function LandlordProperties() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const properties = [
    {
      id: 1,
      name: "Maple Apartments",
      address: "123 Main Street, Springfield, IL 62701",
      type: "Apartment Complex",
      units: 12,
      occupied: 11,
      occupancyRate: "92%",
      monthlyRent: "$22,200",
    },
    {
      id: 2,
      name: "Oak Residences",
      address: "456 Oak Avenue, Springfield, IL 62702",
      type: "Apartment Complex",
      units: 8,
      occupied: 8,
      occupancyRate: "100%",
      monthlyRent: "$14,800",
    },
  ];

  const units = [
    { unit: "1A", bedrooms: 2, bathrooms: 1, sqft: 850, rent: "$1,650", tenant: "John Doe", leaseEnd: "Dec 31, 2025" },
    { unit: "2A", bedrooms: 2, bathrooms: 1, sqft: 850, rent: "$1,650", tenant: "Jane Smith", leaseEnd: "Nov 15, 2025" },
    { unit: "3A", bedrooms: 2, bathrooms: 2, sqft: 950, rent: "$1,850", tenant: "Bob Johnson", leaseEnd: "Jan 20, 2026" },
    { unit: "4B", bedrooms: 2, bathrooms: 2, sqft: 950, rent: "$1,850", tenant: "Sarah Johnson", leaseEnd: "Mar 31, 2025" },
    { unit: "5C", bedrooms: 3, bathrooms: 2, sqft: 1100, rent: "$2,100", tenant: "Mike Wilson", leaseEnd: "Jun 30, 2025" },
  ];

  return (
    <SidebarProvider>
      <Sidebar userRole="landlord" />
      <SidebarInset>
        <Header userRole="landlord" userName="John Smith" unreadNotifications={5} />
        <div className="flex flex-1 flex-col gap-4 p-4 pt-0">
          <div className="flex h-16 shrink-0 items-center gap-2 border-b px-4">
            <SidebarTrigger className="-ml-1" />
            <Separator orientation="vertical" className="mr-2 h-4" />
          </div>
          <main className="flex-1 overflow-y-auto bg-background p-6 md:p-8">
          <div className="mx-auto max-w-7xl space-y-8">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="mb-2 text-3xl font-bold">Property Management</h1>
                <p className="text-muted-foreground">
                  Manage your properties, units, and tenant assignments
                </p>
              </div>
              <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                <DialogTrigger asChild>
                  <Button>
                    <Plus className="mr-2 h-4 w-4" />
                    Add Property
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-2xl">
                  <DialogHeader>
                    <DialogTitle>Add New Property</DialogTitle>
                    <DialogDescription>
                      Enter property details and upload images
                    </DialogDescription>
                  </DialogHeader>
                  <form className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="property-name">Property Name *</Label>
                      <Input id="property-name" placeholder="e.g., Maple Apartments" required />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="property-address">Address *</Label>
                      <Input id="property-address" placeholder="123 Main Street, City, State ZIP" required />
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <div className="space-y-2">
                        <Label htmlFor="property-type">Property Type *</Label>
                        <Input id="property-type" placeholder="e.g., Apartment Complex" required />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="property-units">Number of Units *</Label>
                        <Input id="property-units" type="number" placeholder="12" required />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="property-contact">Management Contact</Label>
                      <Input id="property-contact" placeholder="Phone number or email" />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="property-photos">Property Photos</Label>
                      <div className="flex items-center justify-center rounded-lg border-2 border-dashed border-border p-8 transition-colors hover:border-primary">
                        <div className="text-center">
                          <Upload className="mx-auto h-8 w-8 text-muted-foreground" />
                          <p className="mt-2 text-sm text-muted-foreground">
                            Click to upload or drag and drop
                          </p>
                          <p className="text-xs text-muted-foreground">
                            PNG, JPG up to 10MB each
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="flex justify-end gap-2">
                      <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                        Cancel
                      </Button>
                      <Button type="submit">Add Property</Button>
                    </div>
                  </form>
                </DialogContent>
              </Dialog>
            </div>

            {/* Properties List */}
            <div className="grid gap-6 lg:grid-cols-2">
              {properties.map((property) => (
                <Card key={property.id} className="shadow-card transition-all hover:shadow-elevated">
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="flex items-start gap-3">
                        <div className="rounded-lg bg-primary/10 p-2">
                          <Building2 className="h-6 w-6 text-primary" />
                        </div>
                        <div>
                          <CardTitle>{property.name}</CardTitle>
                          <CardDescription className="flex items-center gap-1">
                            <MapPin className="h-3 w-3" />
                            {property.address}
                          </CardDescription>
                        </div>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <p className="text-muted-foreground">Type</p>
                        <p className="font-medium">{property.type}</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground">Total Units</p>
                        <p className="font-medium">{property.units}</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground">Occupancy</p>
                        <p className="font-medium">
                          {property.occupied}/{property.units} ({property.occupancyRate})
                        </p>
                      </div>
                      <div>
                        <p className="text-muted-foreground">Monthly Rent</p>
                        <p className="font-medium text-success">{property.monthlyRent}</p>
                      </div>
                    </div>
                    <div className="mt-4 flex gap-2">
                      <Button variant="outline" size="sm" className="flex-1">
                        View Details
                      </Button>
                      <Button variant="outline" size="sm" className="flex-1">
                        Manage Units
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* Units Table */}
            <Card className="shadow-card">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>Units - Maple Apartments</CardTitle>
                    <CardDescription>Manage individual units and tenant assignments</CardDescription>
                  </div>
                  <Button variant="outline" size="sm">
                    <Plus className="mr-2 h-4 w-4" />
                    Add Unit
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="rounded-md border">
                  <Table>
                    <TableHeader>
                      <TableRow className="bg-muted/50">
                        <TableHead>Unit</TableHead>
                        <TableHead>Bed/Bath</TableHead>
                        <TableHead>Sq Ft</TableHead>
                        <TableHead className="text-right">Rent</TableHead>
                        <TableHead>Tenant</TableHead>
                        <TableHead>Lease End</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {units.map((unit) => (
                        <TableRow key={unit.unit} className="group">
                          <TableCell className="font-medium">{unit.unit}</TableCell>
                          <TableCell>
                            <div className="flex items-center gap-1">
                              <span>{unit.bedrooms}bd</span>
                              <span className="text-muted-foreground">/</span>
                              <span>{unit.bathrooms}ba</span>
                            </div>
                          </TableCell>
                          <TableCell className="text-muted-foreground">{unit.sqft.toLocaleString()}</TableCell>
                          <TableCell className="text-right font-semibold">{unit.rent}</TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center text-xs font-semibold text-primary">
                                {unit.tenant.split(' ').map(n => n[0]).join('')}
                              </div>
                              <span>{unit.tenant}</span>
                            </div>
                          </TableCell>
                          <TableCell className="text-muted-foreground">{unit.leaseEnd}</TableCell>
                          <TableCell className="text-right">
                            <Button variant="ghost" size="sm" className="opacity-0 group-hover:opacity-100 transition-opacity">
                              Edit
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          </div>
          </main>
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}

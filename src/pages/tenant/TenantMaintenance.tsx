import { useState } from "react";
import { Header } from "@/components/layout/Header";
import { Sidebar } from "@/components/layout/Sidebar";
import { SidebarProvider, SidebarInset, SidebarTrigger } from "@/components/ui/sidebar";
import { Separator } from "@/components/ui/separator";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { StatusBadge } from "@/components/ui/status-badge";
import { Plus, Upload, Calendar, User, Wrench } from "lucide-react";

export default function TenantMaintenance() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const requests = [
    {
      id: 1,
      title: "Kitchen sink leaking",
      category: "Plumbing",
      priority: "High",
      status: "in-progress" as const,
      description: "Water is dripping from under the sink. Getting worse.",
      createdDate: "Jan 20, 2025",
      updatedDate: "Jan 21, 2025",
      assignedTo: "Mike Johnson - Plumbing Pro",
      scheduledDate: "Jan 22, 2025 - 9:00 AM",
    },
    {
      id: 2,
      title: "AC not cooling properly",
      category: "HVAC",
      priority: "Medium",
      status: "submitted" as const,
      description: "Air conditioner is running but not cooling the unit effectively.",
      createdDate: "Jan 18, 2025",
      updatedDate: "Jan 18, 2025",
    },
    {
      id: 3,
      title: "Broken window latch",
      category: "General Maintenance",
      priority: "Low",
      status: "resolved" as const,
      description: "Window latch in bedroom came loose.",
      createdDate: "Jan 10, 2025",
      updatedDate: "Jan 15, 2025",
      assignedTo: "Tom Roberts - General Maintenance",
    },
  ];

  return (
    <SidebarProvider>
      <Sidebar userRole="tenant" />
      <SidebarInset>
        <Header userRole="tenant" userName="Sarah Johnson" unreadNotifications={3} />
        <div className="flex flex-1 flex-col gap-4 p-4 pt-0">
          <div className="flex h-16 shrink-0 items-center gap-2 border-b px-4">
            <SidebarTrigger className="-ml-1" />
            <Separator orientation="vertical" className="mr-2 h-4" />
          </div>
          <main className="flex-1 overflow-y-auto bg-background p-6 md:p-8">
          <div className="mx-auto max-w-5xl space-y-8">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="mb-2 text-3xl font-bold">Maintenance Requests</h1>
                <p className="text-muted-foreground">
                  Submit and track maintenance issues for your unit
                </p>
              </div>
              <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                <DialogTrigger asChild>
                  <Button>
                    <Plus className="mr-2 h-4 w-4" />
                    New Request
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-2xl">
                  <DialogHeader>
                    <DialogTitle>Submit Maintenance Request</DialogTitle>
                    <DialogDescription>
                      Provide details about the issue. Include photos if possible.
                    </DialogDescription>
                  </DialogHeader>
                  <form className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="title">Issue Title *</Label>
                      <Input id="title" placeholder="Brief description of the problem" required />
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <div className="space-y-2">
                        <Label htmlFor="category">Category *</Label>
                        <Select>
                          <SelectTrigger id="category">
                            <SelectValue placeholder="Select category" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="plumbing">Plumbing</SelectItem>
                            <SelectItem value="electrical">Electrical</SelectItem>
                            <SelectItem value="hvac">HVAC</SelectItem>
                            <SelectItem value="appliances">Appliances</SelectItem>
                            <SelectItem value="general">General Maintenance</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="priority">Priority *</Label>
                        <Select>
                          <SelectTrigger id="priority">
                            <SelectValue placeholder="Select priority" />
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
                      <Label htmlFor="description">Description *</Label>
                      <Textarea
                        id="description"
                        placeholder="Provide detailed information about the issue..."
                        rows={4}
                        required
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="photos">Photos</Label>
                      <div className="flex items-center justify-center rounded-lg border-2 border-dashed border-border p-8 transition-colors hover:border-primary">
                        <div className="text-center">
                          <Upload className="mx-auto h-8 w-8 text-muted-foreground" />
                          <p className="mt-2 text-sm text-muted-foreground">
                            Click to upload or drag and drop
                          </p>
                          <p className="text-xs text-muted-foreground">
                            PNG, JPG up to 10MB
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="availability">Preferred Time for Access</Label>
                      <Input id="availability" placeholder="e.g., Weekdays after 2 PM" />
                    </div>

                    <div className="flex justify-end gap-2">
                      <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                        Cancel
                      </Button>
                      <Button type="submit">Submit Request</Button>
                    </div>
                  </form>
                </DialogContent>
              </Dialog>
            </div>

            <div className="space-y-4">
              {requests.map((request) => (
                <Card key={request.id} className="shadow-card transition-all hover:shadow-elevated">
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="space-y-1">
                        <CardTitle>{request.title}</CardTitle>
                        <CardDescription>
                          {request.category} • Priority: {request.priority}
                        </CardDescription>
                      </div>
                      <StatusBadge status={request.status} />
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <p className="text-sm text-muted-foreground">{request.description}</p>
                    
                    <div className="grid gap-4 text-sm sm:grid-cols-2">
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <Calendar className="h-4 w-4" />
                        <span>Created: {request.createdDate}</span>
                      </div>
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <Calendar className="h-4 w-4" />
                        <span>Updated: {request.updatedDate}</span>
                      </div>
                      {request.assignedTo && (
                        <div className="flex items-center gap-2 text-muted-foreground">
                          <User className="h-4 w-4" />
                          <span>{request.assignedTo}</span>
                        </div>
                      )}
                      {request.scheduledDate && (
                        <div className="flex items-center gap-2 font-medium text-primary">
                          <Calendar className="h-4 w-4" />
                          <span>Scheduled: {request.scheduledDate}</span>
                        </div>
                      )}
                    </div>

                    {request.status === "submitted" && (
                      <div className="rounded-lg bg-muted p-3 text-sm">
                        <p className="text-muted-foreground">
                          Your request has been received and is being reviewed by the property management team.
                        </p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>

            {requests.length === 0 && (
              <Card className="shadow-card">
                <CardContent className="flex flex-col items-center justify-center py-12">
                  <Wrench className="mb-4 h-12 w-12 text-muted-foreground" />
                  <h3 className="mb-2 text-lg font-semibold">No maintenance requests</h3>
                  <p className="mb-4 text-center text-sm text-muted-foreground">
                    Everything's running smoothly. Report an issue if needed.
                  </p>
                  <Button onClick={() => setIsDialogOpen(true)}>
                    <Plus className="mr-2 h-4 w-4" />
                    Submit Request
                  </Button>
                </CardContent>
              </Card>
            )}
          </div>
          </main>
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}

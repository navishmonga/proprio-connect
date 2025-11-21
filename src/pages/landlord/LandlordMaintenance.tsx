import { useState, useMemo } from "react";
import { Header } from "@/components/layout/Header";
import { Sidebar } from "@/components/layout/Sidebar";
import { SidebarProvider, SidebarInset, SidebarTrigger } from "@/components/ui/sidebar";
import { Separator } from "@/components/ui/separator";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { StatusBadge } from "@/components/ui/status-badge";
import { Badge } from "@/components/ui/badge";
import { KanbanBoard } from "@/components/ui/kanban";
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import { Filter, Calendar, User, DollarSign, MessageSquare, LayoutGrid, List, ChevronLeft, ChevronRight } from "lucide-react";

type ViewType = "list" | "kanban";

export default function LandlordMaintenance() {
  const [viewType, setViewType] = useState<ViewType>("list");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;

  const maintenanceRequests = [
    {
      id: 1,
      property: "Maple Apartments",
      unit: "4B",
      tenant: "Sarah Johnson",
      issue: "Kitchen sink leaking",
      category: "Plumbing",
      priority: "High",
      status: "in-progress" as const,
      description: "Water is dripping from under the sink. Getting worse.",
      createdDate: "Jan 20, 2025",
      updatedDate: "Jan 21, 2025",
      assignedTo: "Mike Johnson - Plumbing Pro",
      scheduledDate: "Jan 22, 2025 - 9:00 AM",
      estimatedCost: "$150-200",
    },
    {
      id: 2,
      property: "Maple Apartments",
      unit: "7A",
      tenant: "Mike Wilson",
      issue: "AC not cooling properly",
      category: "HVAC",
      priority: "Medium",
      status: "submitted" as const,
      description: "Air conditioner is running but not cooling the unit effectively.",
      createdDate: "Jan 18, 2025",
      updatedDate: "Jan 18, 2025",
    },
    {
      id: 3,
      property: "Oak Residences",
      unit: "2C",
      tenant: "Jane Smith",
      issue: "Broken window latch",
      category: "General",
      priority: "Low",
      status: "scheduled" as const,
      description: "Window latch in bedroom came loose.",
      createdDate: "Jan 15, 2025",
      updatedDate: "Jan 19, 2025",
      assignedTo: "Tom Roberts - General Maintenance",
      scheduledDate: "Jan 24, 2025 - 2:00 PM",
      estimatedCost: "$50",
    },
    {
      id: 4,
      property: "Maple Apartments",
      unit: "3A",
      tenant: "Bob Johnson",
      issue: "Garbage disposal jammed",
      category: "Plumbing",
      priority: "Medium",
      status: "submitted" as const,
      description: "Disposal is making grinding noise and won't drain.",
      createdDate: "Jan 21, 2025",
      updatedDate: "Jan 21, 2025",
    },
    {
      id: 5,
      property: "Oak Residences",
      unit: "5B",
      tenant: "Alice Brown",
      issue: "Heating system not working",
      category: "HVAC",
      priority: "High",
      status: "resolved" as const,
      description: "Heater stopped working during cold weather.",
      createdDate: "Jan 10, 2025",
      updatedDate: "Jan 15, 2025",
      assignedTo: "HVAC Solutions Inc.",
      estimatedCost: "$300",
    },
    {
      id: 6,
      property: "Maple Apartments",
      unit: "1A",
      tenant: "David Lee",
      issue: "Door lock malfunction",
      category: "General",
      priority: "Medium",
      status: "scheduled" as const,
      description: "Front door lock is difficult to turn.",
      createdDate: "Jan 19, 2025",
      updatedDate: "Jan 20, 2025",
      assignedTo: "Locksmith Pro",
      scheduledDate: "Jan 25, 2025 - 10:00 AM",
      estimatedCost: "$80",
    },
    {
      id: 7,
      property: "Oak Residences",
      unit: "3D",
      tenant: "Emma Wilson",
      issue: "Bathroom tile cracked",
      category: "General",
      priority: "Low",
      status: "submitted" as const,
      description: "Several tiles in the shower are cracked.",
      createdDate: "Jan 22, 2025",
      updatedDate: "Jan 22, 2025",
    },
    {
      id: 8,
      property: "Maple Apartments",
      unit: "6C",
      tenant: "Chris Martinez",
      issue: "Electrical outlet not working",
      category: "Electrical",
      priority: "High",
      status: "in-progress" as const,
      description: "Outlet in kitchen stopped working.",
      createdDate: "Jan 20, 2025",
      updatedDate: "Jan 21, 2025",
      assignedTo: "Electric Solutions",
      estimatedCost: "$120-150",
    },
  ];

  // Pagination logic
  const totalPages = Math.ceil(maintenanceRequests.length / itemsPerPage);
  const paginatedRequests = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    return maintenanceRequests.slice(startIndex, endIndex);
  }, [currentPage, maintenanceRequests]);

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const priorityColors = {
    High: "bg-error/10 text-error border-error/20",
    Medium: "bg-warning/10 text-warning border-warning/20",
    Low: "bg-info/10 text-info border-info/20",
  };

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
                <h1 className="mb-2 text-3xl font-bold">Maintenance Management</h1>
                <p className="text-muted-foreground">
                  Triage, assign, and track maintenance requests across all properties
                </p>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  variant={viewType === "list" ? "default" : "outline"}
                  size="sm"
                  onClick={() => setViewType("list")}
                >
                  <List className="h-4 w-4 mr-2" />
                  List
                </Button>
                <Button
                  variant={viewType === "kanban" ? "default" : "outline"}
                  size="sm"
                  onClick={() => setViewType("kanban")}
                >
                  <LayoutGrid className="h-4 w-4 mr-2" />
                  Kanban
                </Button>
              </div>
            </div>

            {/* Filters */}
            <Card className="shadow-card">
              <CardContent className="p-4">
                <div className="flex flex-wrap gap-4">
                  <Select defaultValue="all">
                    <SelectTrigger className="w-[180px]">
                      <SelectValue placeholder="Property" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Properties</SelectItem>
                      <SelectItem value="maple">Maple Apartments</SelectItem>
                      <SelectItem value="oak">Oak Residences</SelectItem>
                    </SelectContent>
                  </Select>

                  <Select defaultValue="all">
                    <SelectTrigger className="w-[180px]">
                      <SelectValue placeholder="Status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Statuses</SelectItem>
                      <SelectItem value="submitted">Submitted</SelectItem>
                      <SelectItem value="in-progress">In Progress</SelectItem>
                      <SelectItem value="scheduled">Scheduled</SelectItem>
                      <SelectItem value="resolved">Resolved</SelectItem>
                    </SelectContent>
                  </Select>

                  <Select defaultValue="all">
                    <SelectTrigger className="w-[180px]">
                      <SelectValue placeholder="Priority" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Priorities</SelectItem>
                      <SelectItem value="high">High</SelectItem>
                      <SelectItem value="medium">Medium</SelectItem>
                      <SelectItem value="low">Low</SelectItem>
                    </SelectContent>
                  </Select>

                  <Button variant="outline" className="ml-auto">
                    <Filter className="mr-2 h-4 w-4" />
                    More Filters
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Maintenance Requests */}
            {viewType === "list" ? (
              <>
                <div className="space-y-4">
                  {paginatedRequests.map((request) => (
                <Card key={request.id} className="shadow-card transition-all hover:shadow-elevated">
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <CardTitle>{request.issue}</CardTitle>
                          <Badge variant="outline" className={priorityColors[request.priority as keyof typeof priorityColors]}>
                            {request.priority}
                          </Badge>
                        </div>
                        <CardDescription>
                          {request.property} • Unit {request.unit} • {request.category}
                        </CardDescription>
                      </div>
                      <StatusBadge status={request.status} />
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <p className="text-sm text-muted-foreground">{request.description}</p>
                    
                    <div className="grid gap-4 text-sm sm:grid-cols-2 lg:grid-cols-4">
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <User className="h-4 w-4" />
                        <div>
                          <p className="text-xs">Tenant</p>
                          <p className="font-medium text-foreground">{request.tenant}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <Calendar className="h-4 w-4" />
                        <div>
                          <p className="text-xs">Created</p>
                          <p className="font-medium text-foreground">{request.createdDate}</p>
                        </div>
                      </div>
                      {request.assignedTo && (
                        <div className="flex items-center gap-2 text-muted-foreground">
                          <User className="h-4 w-4" />
                          <div>
                            <p className="text-xs">Assigned To</p>
                            <p className="font-medium text-foreground">{request.assignedTo}</p>
                          </div>
                        </div>
                      )}
                      {request.estimatedCost && (
                        <div className="flex items-center gap-2 text-muted-foreground">
                          <DollarSign className="h-4 w-4" />
                          <div>
                            <p className="text-xs">Est. Cost</p>
                            <p className="font-medium text-foreground">{request.estimatedCost}</p>
                          </div>
                        </div>
                      )}
                    </div>

                    {request.scheduledDate && (
                      <div className="rounded-lg bg-accent p-3 text-sm">
                        <div className="flex items-center gap-2 font-medium">
                          <Calendar className="h-4 w-4 text-primary" />
                          <span>Scheduled: {request.scheduledDate}</span>
                        </div>
                      </div>
                    )}

                    <div className="flex flex-wrap gap-2">
                      {request.status === "submitted" && (
                        <>
                          <Button size="sm">Assign Contractor</Button>
                          <Button size="sm" variant="outline">Schedule</Button>
                        </>
                      )}
                      {request.status === "in-progress" && (
                        <>
                          <Button size="sm">Mark Resolved</Button>
                          <Button size="sm" variant="outline">Add Note</Button>
                        </>
                      )}
                      <Button size="sm" variant="outline">
                        <MessageSquare className="mr-2 h-4 w-4" />
                        Message Tenant
                      </Button>
                      <Button size="sm" variant="ghost">View Details</Button>
                    </div>
                  </CardContent>
                </Card>
                  ))}
                </div>

                {/* Pagination */}
                {totalPages > 1 && (
                  <div className="mt-8">
                    <Pagination>
                      <PaginationContent>
                        <PaginationItem>
                          <Button
                            variant="ghost"
                            size="default"
                            onClick={() => handlePageChange(Math.max(1, currentPage - 1))}
                            disabled={currentPage === 1}
                            className="gap-1 pl-2.5"
                          >
                            <ChevronLeft className="h-4 w-4" />
                            <span>Previous</span>
                          </Button>
                        </PaginationItem>
                        
                        {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => {
                          if (
                            page === 1 ||
                            page === totalPages ||
                            (page >= currentPage - 1 && page <= currentPage + 1)
                          ) {
                            return (
                              <PaginationItem key={page}>
                                <Button
                                  variant={currentPage === page ? "outline" : "ghost"}
                                  size="icon"
                                  onClick={() => handlePageChange(page)}
                                  className="h-9 w-9"
                                >
                                  {page}
                                </Button>
                              </PaginationItem>
                            );
                          } else if (page === currentPage - 2 || page === currentPage + 2) {
                            return (
                              <PaginationItem key={page}>
                                <PaginationEllipsis />
                              </PaginationItem>
                            );
                          }
                          return null;
                        })}
                        
                        <PaginationItem>
                          <Button
                            variant="ghost"
                            size="default"
                            onClick={() => handlePageChange(Math.min(totalPages, currentPage + 1))}
                            disabled={currentPage === totalPages}
                            className="gap-1 pr-2.5"
                          >
                            <span>Next</span>
                            <ChevronRight className="h-4 w-4" />
                          </Button>
                        </PaginationItem>
                      </PaginationContent>
                    </Pagination>
                  </div>
                )}
              </>
            ) : (
              <Card className="mt-6 shadow-card">
                <CardContent className="p-4">
                  <KanbanBoard items={maintenanceRequests} priorityColors={priorityColors} />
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

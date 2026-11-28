export type UserRole = "owner" | "manager" | "tenant" | "landlord";

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  avatar?: string | null;
  phone?: string | null;
  bio?: string | null;
  currentOrganizationId?: string | null;
  emergencyContact?: {
    name: string;
    phone: string;
    relationship: string;
  };
  createdAt?: string;
  updatedAt?: string;
}

export interface OrganizationMember {
  user: User | string;
  role: UserRole;
  joinedAt: string;
}

export interface Organization {
  id: string;
  name: string;
  slug: string;
  ownerId: string;
  members: OrganizationMember[];
  createdAt: string;
  updatedAt: string;
}

export interface Property {
  id: string;
  organizationId: string;
  ownerId: string;
  name: string;
  address: string;
  city: string;
  state: string;
  zipCode: string;
  type: string;
  status: "active" | "archived";
  images: string[];
  description?: string | null;
  amenities: string[];
  stats?: {
    totalUnits: number;
    occupiedUnits: number;
    vacantUnits: number;
    occupancyRate: number;
  };
  createdAt?: string;
}

export interface Building {
  id: string;
  propertyId: string;
  name: string;
  description?: string | null;
  totalFloors: number;
  createdAt?: string;
}

export interface Unit {
  id: string;
  propertyId: string;
  buildingId?: string | null;
  unitNumber: string;
  floor: number;
  bedrooms: number;
  bathrooms: number;
  squareFeet: number;
  rentAmount: number;
  status: "vacant" | "occupied" | "maintenance";
  currentTenantId?: User | string | null;
  description?: string | null;
  amenities?: string[];
  createdAt?: string;
}

export interface Lease {
  id: string;
  organizationId: string;
  propertyId: Property | string;
  unitId: Unit | string;
  tenantId: User | string;
  startDate: string;
  endDate: string;
  monthlyRent: number;
  securityDeposit: number;
  status: "pending" | "active" | "expired" | "terminated";
  documents: { name: string; url: string; uploadedAt: string }[];
  createdAt?: string;
}

export interface UnitAssignment {
  id: string;
  tenantId: User | string;
  unitId: Unit | string;
  propertyId: Property | string;
  startDate: string;
  endDate?: string | null;
  status: "active" | "moved" | "terminated";
  notes?: string | null;
}

export interface RentSchedule {
  id: string;
  organizationId: string;
  leaseId: Lease | string;
  tenantId: User | string;
  unitId: Unit | string;
  propertyId: Property | string;
  dueDate: string;
  amount: number;
  status: "pending" | "paid" | "overdue";
  period: string;
  paidAt?: string | null;
}

export interface Payment {
  id: string;
  organizationId: string;
  rentScheduleId?: string | null;
  propertyId: Property | string;
  unitId?: Unit | string | null;
  tenantId: User | string;
  amount: number;
  paidDate: string;
  status: "pending" | "paid" | "cancelled";
  method: "stripe" | "bank_transfer" | "credit_card" | "cash" | "check";
  transactionId?: string | null;
  stripeSessionId?: string | null;
  notes?: string | null;
}

export interface InternalNote {
  authorId: string;
  authorName: string;
  text: string;
  createdAt: string;
}

export interface MaintenanceRequest {
  id: string;
  organizationId: string;
  propertyId: Property | string;
  unitId?: Unit | string | null;
  tenantId: User | string;
  title: string;
  description: string;
  category: "plumbing" | "electrical" | "hvac" | "appliance" | "structural" | "pest" | "other";
  priority: "low" | "medium" | "high" | "urgent";
  status: "open" | "assigned" | "in_progress" | "completed";
  images: string[];
  assignedManagerId?: User | string | null;
  internalNotes: InternalNote[];
  completedAt?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface AppNotification {
  id: string;
  userId: string;
  organizationId?: string | null;
  type: "rent_due" | "payment_received" | "maintenance_update" | "lease_expiry";
  channel: "in_app" | "email";
  title: string;
  message: string;
  read: boolean;
  deliveryStatus: "pending" | "sent" | "failed";
  createdAt: string;
}

export interface OwnerDashboardData {
  totalProperties: number;
  totalUnits: number;
  occupiedUnits: number;
  vacantUnits: number;
  maintenanceUnits: number;
  occupancyRate: number;
  monthlyRent: number;
  outstandingPayments: number;
  unpaidCount: number;
  recentPayments: Payment[];
}

export interface ManagerDashboardData {
  openMaintenanceRequests: number;
  maintenanceItems: MaintenanceRequest[];
  upcomingLeases: Lease[];
  overduePayments: RentSchedule[];
  totalOverdueAmount: number;
}

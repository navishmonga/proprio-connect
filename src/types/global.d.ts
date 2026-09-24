/**
 * Global Type Declarations
 * These types are available throughout the application without explicit imports
 */

// Global namespace for app-wide types
declare global {
  // User Types
  namespace App {
    interface User {
      id: string;
      email: string;
      name: string;
      role: "landlord" | "tenant";
      avatar?: string;
      phone?: string;
      createdAt: string;
      updatedAt: string;
    }

    // Auth Types
    interface LoginRequest {
      email: string;
      password: string;
    }

    interface LoginResponse {
      user: User;
      token: string;
      refreshToken: string;
    }

    interface RegisterRequest {
      email: string;
      password: string;
      name: string;
      role: "landlord" | "tenant";
      phone?: string;
    }

    interface RegisterResponse {
      user: User;
      token: string;
      refreshToken: string;
    }

    // Property Types
    interface Property {
      id: string;
      landlordId: string;
      name: string;
      address: string;
      city: string;
      state: string;
      zipCode: string;
      type: "apartment" | "house" | "condo" | "townhouse";
      bedrooms: number;
      bathrooms: number;
      squareFeet?: number;
      rent: number;
      status: "available" | "occupied" | "maintenance";
      images?: string[];
      description?: string;
      amenities?: string[];
      createdAt: string;
      updatedAt: string;
    }

    interface PropertyCreateRequest {
      name: string;
      address: string;
      city: string;
      state: string;
      zipCode: string;
      type: "apartment" | "house" | "condo" | "townhouse";
      bedrooms: number;
      bathrooms: number;
      squareFeet?: number;
      rent: number;
      images?: string[];
      description?: string;
      amenities?: string[];
    }

    interface PropertyUpdateRequest extends Partial<PropertyCreateRequest> {
      status?: "available" | "occupied" | "maintenance";
    }

    // Maintenance Types
    interface MaintenanceRequest {
      id: string;
      propertyId: string;
      tenantId: string;
      title: string;
      description: string;
      category: "plumbing" | "electrical" | "hvac" | "appliance" | "other";
      priority: "low" | "medium" | "high" | "urgent";
      status: "submitted" | "scheduled" | "in-progress" | "resolved" | "cancelled";
      images?: string[];
      scheduledDate?: string;
      completedDate?: string;
      assignedTo?: string;
      notes?: string;
      createdAt: string;
      updatedAt: string;
    }

    interface MaintenanceCreateRequest {
      propertyId: string;
      title: string;
      description: string;
      category: "plumbing" | "electrical" | "hvac" | "appliance" | "other";
      priority: "low" | "medium" | "high" | "urgent";
      images?: string[];
    }

    interface MaintenanceUpdateRequest {
      status?: "submitted" | "scheduled" | "in-progress" | "resolved" | "cancelled";
      scheduledDate?: string;
      completedDate?: string;
      assignedTo?: string;
      notes?: string;
    }

    // Payment Types
    interface Payment {
      id: string;
      propertyId: string;
      tenantId: string;
      amount: number;
      dueDate: string;
      paidDate?: string;
      status: "pending" | "paid" | "overdue" | "cancelled";
      method?: "bank_transfer" | "credit_card" | "check" | "cash";
      transactionId?: string;
      createdAt: string;
      updatedAt: string;
    }

    interface PaymentCreateRequest {
      propertyId: string;
      amount: number;
      dueDate: string;
    }

    interface PaymentUpdateRequest {
      status?: "pending" | "paid" | "overdue" | "cancelled";
      paidDate?: string;
      method?: "bank_transfer" | "credit_card" | "check" | "cash";
      transactionId?: string;
    }

    // Message Types
    interface Message {
      id: string;
      conversationId: string;
      senderId: string;
      receiverId: string;
      content: string;
      read: boolean;
      attachments?: string[];
      createdAt: string;
      updatedAt: string;
    }

    interface MessageCreateRequest {
      receiverId: string;
      content: string;
      attachments?: string[];
    }

    // API Response Types
    interface ApiError {
      message: string;
      code?: string;
      errors?: Record<string, string[]>;
    }

    interface PaginatedResponse<T> {
      data: T[];
      total: number;
      page: number;
      limit: number;
      totalPages: number;
    }

    // Common Types
    type UserRole = "landlord" | "tenant";
    type PropertyType = "apartment" | "house" | "condo" | "townhouse";
    type PropertyStatus = "available" | "occupied" | "maintenance";
    type MaintenanceCategory = "plumbing" | "electrical" | "hvac" | "appliance" | "other";
    type Priority = "low" | "medium" | "high" | "urgent";
    type MaintenanceStatus = "submitted" | "scheduled" | "in-progress" | "resolved" | "cancelled";
    type PaymentStatus = "pending" | "paid" | "overdue" | "cancelled";
    type PaymentMethod = "bank_transfer" | "credit_card" | "check" | "cash";
    type Theme = "light" | "dark" | "system";
  }
}

// This file must be a module to augment the global namespace
export {};


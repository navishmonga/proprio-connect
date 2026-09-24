/**
 * Central Types Export
 * 
 * All types are defined once in src/types/global.d.ts (App namespace)
 * This file re-exports them for convenience if you prefer explicit imports.
 * 
 * Recommended: Use global types (no import needed)
 *   const user: App.User = ...
 * 
 * Alternative: Import explicitly
 *   import type { User } from "@/types"
 */

// Re-export all types from api.ts (which re-exports from global App namespace)
export type {
  User,
  LoginRequest,
  LoginResponse,
  RegisterRequest,
  RegisterResponse,
  Property,
  PropertyCreateRequest,
  PropertyUpdateRequest,
  MaintenanceRequest,
  MaintenanceCreateRequest,
  MaintenanceUpdateRequest,
  Payment,
  PaymentCreateRequest,
  PaymentUpdateRequest,
  Message,
  MessageCreateRequest,
  ApiError,
  PaginatedResponse,
} from "./api";

// Export type aliases for convenience
export type UserRole = "landlord" | "tenant";
export type PropertyType = "apartment" | "house" | "condo" | "townhouse";
export type PropertyStatus = "available" | "occupied" | "maintenance";
export type MaintenanceCategory = "plumbing" | "electrical" | "hvac" | "appliance" | "other";
export type Priority = "low" | "medium" | "high" | "urgent";
export type MaintenanceStatus = "submitted" | "scheduled" | "in-progress" | "resolved" | "cancelled";
export type PaymentStatus = "pending" | "paid" | "overdue" | "cancelled";
export type PaymentMethod = "bank_transfer" | "credit_card" | "check" | "cash";
export type Theme = "light" | "dark" | "system";

// Helper type for form data
export type FormData<T> = T;

// Helper type for API responses
export type ApiResponse<T> = {
  data: T;
  message?: string;
};

// Helper type for pagination
export type PaginationParams = {
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
};

// Helper type for filters
export type FilterParams = {
  search?: string;
  status?: string;
  [key: string]: unknown;
};


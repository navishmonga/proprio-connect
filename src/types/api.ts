/**
 * API Type Re-exports
 * 
 * This file re-exports types from the global App namespace for convenience.
 * All types are defined once in src/types/global.d.ts and available globally.
 * 
 * You can use either approach:
 * 1. Global (recommended): const user: App.User = ...
 * 2. Import: import type { User } from "@/types/api"
 * 
 * Both refer to the same type definition - no duplicates!
 */

// Re-export types from global App namespace as named exports
export type User = App.User;
export type LoginRequest = App.LoginRequest;
export type LoginResponse = App.LoginResponse;
export type RegisterRequest = App.RegisterRequest;
export type RegisterResponse = App.RegisterResponse;

export type Property = App.Property;
export type PropertyCreateRequest = App.PropertyCreateRequest;
export type PropertyUpdateRequest = App.PropertyUpdateRequest;

export type MaintenanceRequest = App.MaintenanceRequest;
export type MaintenanceCreateRequest = App.MaintenanceCreateRequest;
export type MaintenanceUpdateRequest = App.MaintenanceUpdateRequest;

export type Payment = App.Payment;
export type PaymentCreateRequest = App.PaymentCreateRequest;
export type PaymentUpdateRequest = App.PaymentUpdateRequest;

export type Message = App.Message;
export type MessageCreateRequest = App.MessageCreateRequest;

export type ApiError = App.ApiError;
export type PaginatedResponse<T> = App.PaginatedResponse<T>;


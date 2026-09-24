// API Constants
export const API_ENDPOINTS = {
  AUTH: {
    LOGIN: "/auth/login",
    REGISTER: "/auth/register",
    LOGOUT: "/auth/logout",
    ME: "/auth/me",
    REFRESH: "/auth/refresh",
  },
  PROPERTIES: {
    BASE: "/properties",
    BY_ID: (id: string) => `/properties/${id}`,
  },
  MAINTENANCE: {
    BASE: "/maintenance",
    BY_ID: (id: string) => `/maintenance/${id}`,
  },
  PAYMENTS: {
    BASE: "/payments",
    BY_ID: (id: string) => `/payments/${id}`,
  },
  MESSAGES: {
    BASE: "/messages",
    CONVERSATIONS: "/messages/conversations",
    BY_ID: (id: string) => `/messages/${id}`,
  },
} as const;

// App Constants
export const APP_CONFIG = {
  NAME: "PropTech",
  VERSION: "1.0.0",
  DEFAULT_LANGUAGE: "en",
  SUPPORTED_LANGUAGES: ["en", "fr", "es"],
  ITEMS_PER_PAGE: 10,
  MAX_FILE_SIZE: 5 * 1024 * 1024, // 5MB
  ALLOWED_IMAGE_TYPES: ["image/jpeg", "image/png", "image/webp"],
} as const;

// Property Types
export const PROPERTY_TYPES = [
  { value: "apartment", label: "Apartment" },
  { value: "house", label: "House" },
  { value: "condo", label: "Condo" },
  { value: "townhouse", label: "Townhouse" },
] as const;

// Maintenance Categories
export const MAINTENANCE_CATEGORIES = [
  { value: "plumbing", label: "Plumbing" },
  { value: "electrical", label: "Electrical" },
  { value: "hvac", label: "HVAC" },
  { value: "appliance", label: "Appliance" },
  { value: "other", label: "Other" },
] as const;

// Priority Levels
export const PRIORITY_LEVELS = [
  { value: "low", label: "Low", color: "bg-blue-500" },
  { value: "medium", label: "Medium", color: "bg-yellow-500" },
  { value: "high", label: "High", color: "bg-orange-500" },
  { value: "urgent", label: "Urgent", color: "bg-red-500" },
] as const;

// Status Options
export const MAINTENANCE_STATUSES = [
  { value: "submitted", label: "Submitted" },
  { value: "scheduled", label: "Scheduled" },
  { value: "in-progress", label: "In Progress" },
  { value: "resolved", label: "Resolved" },
  { value: "cancelled", label: "Cancelled" },
] as const;

export const PAYMENT_STATUSES = [
  { value: "pending", label: "Pending" },
  { value: "paid", label: "Paid" },
  { value: "overdue", label: "Overdue" },
  { value: "cancelled", label: "Cancelled" },
] as const;

export const PROPERTY_STATUSES = [
  { value: "available", label: "Available" },
  { value: "occupied", label: "Occupied" },
  { value: "maintenance", label: "Maintenance" },
] as const;


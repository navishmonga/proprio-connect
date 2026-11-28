import { Request } from 'express';
import type { UserRole } from '../constants/index.js';

export interface JwtPayload {
  sub: string;
  email: string;
  role: UserRole;
  iat?: number;
  exp?: number;
}

export interface AuthenticatedUser {
  id: string;
  email: string;
  role: UserRole;
  currentOrganizationId?: string;
  organizations?: Array<{ organizationId: string; role: UserRole; status: string }>;
}

export interface AuthenticatedRequest extends Request {
  user: AuthenticatedUser;
}

export interface PaginationParams {
  page?: number;
  limit?: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
  code?: string;
  errors?: Record<string, string[]>;
}

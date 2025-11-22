// User & Auth Types
export type UserRole = "admin" | "staff" | "procurement";

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  warehouseId?: string;
  departmentId?: string;
}

// API Response Types
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

// Pagination
export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    pageSize: number;
    total: number;
    totalPages: number;
  };
}

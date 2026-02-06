// 공통 타입 정의

export type Role = "ADMIN" | "ACCOUNTANT" | "LEADER" | "MEMBER" | "VIEWER";

export type BudgetStatus = "DRAFT" | "PENDING" | "APPROVED" | "REJECTED";

export type ExpenseStatus = "PENDING" | "APPROVED" | "REJECTED" | "PAID";

export type TransactionType = "INCOME" | "EXPENSE";

export type PaymentMethod = "CASH" | "CARD" | "TRANSFER";

// 사용자 세션 타입
export interface UserSession {
  id: string;
  email: string;
  name: string;
  role: Role;
  teamId?: string;
}

// API 응답 타입
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

// 페이지네이션
export interface PaginationParams {
  page: number;
  limit: number;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

// 필터 타입
export interface DateRangeFilter {
  startDate?: Date;
  endDate?: Date;
}

export interface BudgetFilter extends DateRangeFilter {
  year?: number;
  quarter?: number;
  categoryId?: string;
  status?: BudgetStatus;
}

export interface ExpenseFilter extends DateRangeFilter {
  categoryId?: string;
  status?: ExpenseStatus;
  requesterId?: string;
  isUrgent?: boolean;
}

export interface TransactionFilter extends DateRangeFilter {
  type?: TransactionType;
  paymentMethod?: PaymentMethod;
}

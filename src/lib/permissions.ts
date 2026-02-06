import type { Role } from "@prisma/client";

/**
 * Permission constants for different actions in the system
 */
export const PERMISSIONS = {
  // Budget permissions
  BUDGET_CREATE: "budget:create",
  BUDGET_EDIT: "budget:edit",
  BUDGET_VIEW: "budget:view",
  BUDGET_DELETE: "budget:delete",
  BUDGET_APPROVE: "budget:approve",

  // Expense permissions
  EXPENSE_CREATE: "expense:create",
  EXPENSE_EDIT: "expense:edit",
  EXPENSE_VIEW: "expense:view",
  EXPENSE_DELETE: "expense:delete",
  EXPENSE_APPROVE: "expense:approve",
  EXPENSE_VIEW_ALL: "expense:view_all",
  EXPENSE_VIEW_TEAM: "expense:view_team",

  // Transaction permissions
  TRANSACTION_CREATE: "transaction:create",
  TRANSACTION_EDIT: "transaction:edit",
  TRANSACTION_VIEW: "transaction:view",
  TRANSACTION_DELETE: "transaction:delete",

  // Report permissions
  REPORT_VIEW: "report:view",
  REPORT_VIEW_ALL: "report:view_all",
  REPORT_VIEW_TEAM: "report:view_team",
  REPORT_EXPORT: "report:export",

  // User management permissions
  USER_CREATE: "user:create",
  USER_EDIT: "user:edit",
  USER_VIEW: "user:view",
  USER_DELETE: "user:delete",

  // Settings permissions
  SETTINGS_VIEW: "settings:view",
  SETTINGS_EDIT: "settings:edit",

  // Audit log permissions
  AUDIT_VIEW: "audit:view",
} as const;

export type Permission = (typeof PERMISSIONS)[keyof typeof PERMISSIONS];

/**
 * Role-based permission mapping
 */
const ROLE_PERMISSIONS: Record<Role, Permission[]> = {
  ADMIN: [
    // Full access to everything
    PERMISSIONS.BUDGET_CREATE,
    PERMISSIONS.BUDGET_EDIT,
    PERMISSIONS.BUDGET_VIEW,
    PERMISSIONS.BUDGET_DELETE,
    PERMISSIONS.BUDGET_APPROVE,
    PERMISSIONS.EXPENSE_CREATE,
    PERMISSIONS.EXPENSE_EDIT,
    PERMISSIONS.EXPENSE_VIEW,
    PERMISSIONS.EXPENSE_DELETE,
    PERMISSIONS.EXPENSE_APPROVE,
    PERMISSIONS.EXPENSE_VIEW_ALL,
    PERMISSIONS.TRANSACTION_CREATE,
    PERMISSIONS.TRANSACTION_EDIT,
    PERMISSIONS.TRANSACTION_VIEW,
    PERMISSIONS.TRANSACTION_DELETE,
    PERMISSIONS.REPORT_VIEW,
    PERMISSIONS.REPORT_VIEW_ALL,
    PERMISSIONS.REPORT_EXPORT,
    PERMISSIONS.USER_CREATE,
    PERMISSIONS.USER_EDIT,
    PERMISSIONS.USER_VIEW,
    PERMISSIONS.USER_DELETE,
    PERMISSIONS.SETTINGS_VIEW,
    PERMISSIONS.SETTINGS_EDIT,
    PERMISSIONS.AUDIT_VIEW,
  ],

  ACCOUNTANT: [
    // Budget management
    PERMISSIONS.BUDGET_CREATE,
    PERMISSIONS.BUDGET_EDIT,
    PERMISSIONS.BUDGET_VIEW,
    PERMISSIONS.BUDGET_APPROVE,
    // Expense management
    PERMISSIONS.EXPENSE_CREATE,
    PERMISSIONS.EXPENSE_EDIT,
    PERMISSIONS.EXPENSE_VIEW,
    PERMISSIONS.EXPENSE_VIEW_ALL,
    PERMISSIONS.EXPENSE_APPROVE,
    // Transaction management
    PERMISSIONS.TRANSACTION_CREATE,
    PERMISSIONS.TRANSACTION_EDIT,
    PERMISSIONS.TRANSACTION_VIEW,
    // Reports
    PERMISSIONS.REPORT_VIEW,
    PERMISSIONS.REPORT_VIEW_ALL,
    PERMISSIONS.REPORT_EXPORT,
    // Settings (view only)
    PERMISSIONS.SETTINGS_VIEW,
  ],

  LEADER: [
    // Budget viewing
    PERMISSIONS.BUDGET_VIEW,
    // Expense approval for team
    PERMISSIONS.EXPENSE_CREATE,
    PERMISSIONS.EXPENSE_EDIT,
    PERMISSIONS.EXPENSE_VIEW,
    PERMISSIONS.EXPENSE_VIEW_TEAM,
    PERMISSIONS.EXPENSE_APPROVE,
    // Transaction viewing
    PERMISSIONS.TRANSACTION_VIEW,
    // Reports for team
    PERMISSIONS.REPORT_VIEW,
    PERMISSIONS.REPORT_VIEW_TEAM,
    PERMISSIONS.REPORT_EXPORT,
  ],

  MEMBER: [
    // Create own expenses
    PERMISSIONS.EXPENSE_CREATE,
    PERMISSIONS.EXPENSE_EDIT,
    PERMISSIONS.EXPENSE_VIEW,
    // View own transactions
    PERMISSIONS.TRANSACTION_VIEW,
    // View basic budgets
    PERMISSIONS.BUDGET_VIEW,
    // View own reports
    PERMISSIONS.REPORT_VIEW,
  ],

  VIEWER: [
    // Read-only access
    PERMISSIONS.BUDGET_VIEW,
    PERMISSIONS.EXPENSE_VIEW,
    PERMISSIONS.TRANSACTION_VIEW,
    PERMISSIONS.REPORT_VIEW,
  ],
};

/**
 * Protected routes that require authentication
 */
const PROTECTED_ROUTES = [
  "/dashboard",
  "/budget",
  "/expenses",
  "/cashbook",
  "/reports",
  "/settings",
  "/api/budget",
  "/api/expenses",
  "/api/transactions",
  "/api/reports",
  "/api/users",
] as const;

/**
 * Public routes that don't require authentication
 */
const PUBLIC_ROUTES = [
  "/",
  "/login",
  "/register",
  "/api/auth",
] as const;

/**
 * Route-based role access control
 * Maps routes to minimum required roles
 */
const ROUTE_ROLE_ACCESS: Record<string, Role[]> = {
  // Admin-only routes
  "/settings": ["ADMIN"],
  "/api/users": ["ADMIN"],

  // Accountant and above
  "/budget": ["ADMIN", "ACCOUNTANT", "LEADER"],
  "/api/budget": ["ADMIN", "ACCOUNTANT"],

  // All authenticated users
  "/dashboard": ["ADMIN", "ACCOUNTANT", "LEADER", "MEMBER", "VIEWER"],
  "/expenses": ["ADMIN", "ACCOUNTANT", "LEADER", "MEMBER"],
  "/cashbook": ["ADMIN", "ACCOUNTANT", "LEADER", "MEMBER", "VIEWER"],
  "/reports": ["ADMIN", "ACCOUNTANT", "LEADER", "MEMBER", "VIEWER"],
};

/**
 * Check if a user has a specific permission
 * @param userRole - The role of the user
 * @param permission - The permission to check
 * @returns True if the user has the permission
 */
export function hasPermission(userRole: Role, permission: Permission): boolean {
  const rolePermissions = ROLE_PERMISSIONS[userRole];
  return rolePermissions.includes(permission);
}

/**
 * Check if a user has any of the specified permissions
 * @param userRole - The role of the user
 * @param permissions - Array of permissions to check
 * @returns True if the user has at least one permission
 */
export function hasAnyPermission(
  userRole: Role,
  permissions: Permission[]
): boolean {
  return permissions.some((permission) => hasPermission(userRole, permission));
}

/**
 * Check if a user has all of the specified permissions
 * @param userRole - The role of the user
 * @param permissions - Array of permissions to check
 * @returns True if the user has all permissions
 */
export function hasAllPermissions(
  userRole: Role,
  permissions: Permission[]
): boolean {
  return permissions.every((permission) => hasPermission(userRole, permission));
}

/**
 * Check if a user can access a specific route
 * @param userRole - The role of the user
 * @param pathname - The route pathname to check
 * @returns True if the user can access the route
 */
export function canAccessRoute(userRole: Role, pathname: string): boolean {
  // Check if it's a public route
  if (PUBLIC_ROUTES.some((route) => pathname.startsWith(route))) {
    return true;
  }

  // Find matching route access rule
  const matchingRoute = Object.keys(ROUTE_ROLE_ACCESS).find((route) =>
    pathname.startsWith(route)
  );

  if (matchingRoute) {
    const allowedRoles = ROUTE_ROLE_ACCESS[matchingRoute];
    return allowedRoles.includes(userRole);
  }

  // Check if it's a protected route - default to denying access unless explicitly allowed
  if (PROTECTED_ROUTES.some((route) => pathname.startsWith(route))) {
    return false;
  }

  // Allow access to other routes by default
  return true;
}

/**
 * Get all permissions for a specific role
 * @param role - The role to get permissions for
 * @returns Array of permissions
 */
export function getRolePermissions(role: Role): Permission[] {
  return ROLE_PERMISSIONS[role];
}

/**
 * Check if a route is protected
 * @param pathname - The route pathname to check
 * @returns True if the route requires authentication
 */
export function isProtectedRoute(pathname: string): boolean {
  return PROTECTED_ROUTES.some((route) => pathname.startsWith(route));
}

/**
 * Check if a route is public
 * @param pathname - The route pathname to check
 * @returns True if the route is publicly accessible
 */
export function isPublicRoute(pathname: string): boolean {
  return PUBLIC_ROUTES.some((route) => pathname.startsWith(route));
}

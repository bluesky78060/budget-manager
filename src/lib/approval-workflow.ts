import type { Role, Expense, Approval } from "@prisma/client";

/**
 * Approval workflow configuration based on expense amount
 *
 * Approval Steps:
 * - Step 1 (LEADER): < 1,000,000 KRW
 * - Step 2 (ACCOUNTANT): >= 1,000,000 and < 5,000,000 KRW
 * - Step 3 (ADMIN): >= 5,000,000 KRW
 */

export const APPROVAL_THRESHOLDS = {
  STEP_1_MAX: 1_000_000, // 100만원
  STEP_2_MAX: 5_000_000, // 500만원
} as const;

export const APPROVAL_ROLES = {
  STEP_1: "LEADER",
  STEP_2: "ACCOUNTANT",
  STEP_3: "ADMIN",
} as const;

/**
 * Get the number of required approval steps based on expense amount
 * @param amount - The expense amount in KRW
 * @returns The number of approval steps required (1, 2, or 3)
 */
export function getRequiredApprovalSteps(amount: number): number {
  if (amount < APPROVAL_THRESHOLDS.STEP_1_MAX) {
    return 1; // Only LEADER approval needed
  } else if (amount < APPROVAL_THRESHOLDS.STEP_2_MAX) {
    return 2; // LEADER + ACCOUNTANT approval needed
  } else {
    return 3; // LEADER + ACCOUNTANT + ADMIN approval needed
  }
}

/**
 * Get the required approver role for a specific step
 * @param step - The approval step (1, 2, or 3)
 * @returns The role required for that step
 */
export function getApproverRoleForStep(step: number): Role {
  switch (step) {
    case 1:
      return APPROVAL_ROLES.STEP_1 as Role;
    case 2:
      return APPROVAL_ROLES.STEP_2 as Role;
    case 3:
      return APPROVAL_ROLES.STEP_3 as Role;
    default:
      throw new Error(`Invalid approval step: ${step}`);
  }
}

/**
 * Check if a user can approve at a specific step based on their role
 * @param userRole - The role of the user attempting approval
 * @param currentStep - The current approval step
 * @returns True if the user can approve at this step
 */
export function canUserApprove(userRole: Role, currentStep: number): boolean {
  const requiredRole = getApproverRoleForStep(currentStep);

  // ADMIN can approve at any step
  if (userRole === "ADMIN") {
    return true;
  }

  // ACCOUNTANT can approve at step 2 or above
  if (userRole === "ACCOUNTANT" && currentStep >= 2) {
    return true;
  }

  // LEADER can approve at step 1
  if (userRole === "LEADER" && currentStep === 1) {
    return true;
  }

  return false;
}

/**
 * Get the next approval step for an expense
 * @param expense - The expense with its current approval status
 * @returns The next step number, or null if all steps are complete
 */
export function getNextApprovalStep(
  expense: Expense & { approvals: Approval[] }
): number | null {
  const amount = Number(expense.amount);
  const requiredSteps = getRequiredApprovalSteps(amount);

  // Get the highest approved step
  const approvedSteps = expense.approvals
    .filter((approval) => approval.status === "APPROVED")
    .map((approval) => approval.step);

  const currentStep = approvedSteps.length > 0 ? Math.max(...approvedSteps) : 0;

  // If current step is less than required, return next step
  if (currentStep < requiredSteps) {
    return currentStep + 1;
  }

  // All required steps are complete
  return null;
}

/**
 * Get the current approval step for an expense
 * @param expense - The expense with its current approval status
 * @returns The current step number (the step that needs to be approved next)
 */
export function getCurrentApprovalStep(
  expense: Expense & { approvals: Approval[] }
): number {
  // Get the highest approved step
  const approvedSteps = expense.approvals
    .filter((approval) => approval.status === "APPROVED")
    .map((approval) => approval.step);

  const lastApprovedStep = approvedSteps.length > 0 ? Math.max(...approvedSteps) : 0;

  // Current step is the next step after the last approved one
  return lastApprovedStep + 1;
}

/**
 * Check if an expense has been rejected at any step
 * @param expense - The expense with its approval history
 * @returns True if the expense has been rejected
 */
export function isExpenseRejected(
  expense: Expense & { approvals: Approval[] }
): boolean {
  return expense.approvals.some((approval) => approval.status === "REJECTED");
}

/**
 * Get a human-readable description of the approval workflow for an expense
 * @param amount - The expense amount
 * @returns Description string
 */
export function getApprovalWorkflowDescription(amount: number): string {
  const steps = getRequiredApprovalSteps(amount);

  if (steps === 1) {
    return "1단계 승인 필요 (팀장)";
  } else if (steps === 2) {
    return "2단계 승인 필요 (팀장 → 경리)";
  } else {
    return "3단계 승인 필요 (팀장 → 경리 → 관리자)";
  }
}

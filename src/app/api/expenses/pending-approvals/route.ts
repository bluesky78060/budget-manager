import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/db";
import { hasPermission, PERMISSIONS } from "@/lib/permissions";
import {
  getCurrentApprovalStep,
  canUserApprove,
  getRequiredApprovalSteps,
  getApprovalWorkflowDescription,
} from "@/lib/approval-workflow";

/**
 * GET /api/expenses/pending-approvals
 * Get expenses that are pending approval for the current user
 *
 * Business Rules:
 * - Returns only expenses in PENDING status
 * - Filters expenses based on user's role and current approval step
 * - LEADER sees expenses at step 1
 * - ACCOUNTANT sees expenses at step 2
 * - ADMIN sees expenses at step 3 (or any step if needed)
 * - Includes approval history and requester information
 * - Sorted by creation date (oldest first) for FIFO processing
 */
export async function GET(request: NextRequest) {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json({ error: "인증이 필요합니다" }, { status: 401 });
    }

    // Check if user has permission to approve expenses
    if (!hasPermission(session.user.role, PERMISSIONS.EXPENSE_APPROVE)) {
      return NextResponse.json(
        { error: "지출 승인 권한이 없습니다" },
        { status: 403 }
      );
    }

    // Get all pending expenses with their approvals
    const allPendingExpenses = await prisma.expense.findMany({
      where: {
        status: "PENDING",
      },
      include: {
        approvals: {
          include: {
            approver: {
              select: {
                id: true,
                name: true,
                email: true,
                role: true,
              },
            },
          },
          orderBy: { step: "asc" },
        },
        requester: {
          select: {
            id: true,
            name: true,
            email: true,
            role: true,
            teamId: true,
          },
        },
        category: {
          select: {
            id: true,
            name: true,
            code: true,
          },
        },
      },
      orderBy: {
        createdAt: "asc", // FIFO: oldest first
      },
    });

    // Filter expenses that need approval from this user's role at current step
    const pendingForUser = allPendingExpenses.filter((expense) => {
      // Skip if already rejected
      const isRejected = expense.approvals.some(
        (approval) => approval.status === "REJECTED"
      );
      if (isRejected) {
        return false;
      }

      // Get the current step that needs approval
      const currentStep = getCurrentApprovalStep(expense);
      const requiredSteps = getRequiredApprovalSteps(Number(expense.amount));

      // Skip if all required steps are complete
      if (currentStep > requiredSteps) {
        return false;
      }

      // Check if user can approve at this step
      return canUserApprove(session.user.role, currentStep);
    });

    // Transform data for response
    const expenses = pendingForUser.map((expense) => {
      const currentStep = getCurrentApprovalStep(expense);
      const requiredSteps = getRequiredApprovalSteps(Number(expense.amount));
      const workflowDescription = getApprovalWorkflowDescription(
        Number(expense.amount)
      );

      // Get approval history
      const approvalHistory = expense.approvals.map((approval) => ({
        id: approval.id,
        step: approval.step,
        status: approval.status,
        comment: approval.comment,
        approver: approval.approver,
        createdAt: approval.createdAt,
      }));

      return {
        id: expense.id,
        title: expense.title,
        description: expense.description,
        amount: expense.amount.toString(),
        categoryId: expense.categoryId,
        category: expense.category,
        isUrgent: expense.isUrgent,
        status: expense.status,
        requester: expense.requester,
        currentStep,
        requiredSteps,
        workflowDescription,
        approvals: approvalHistory,
        approvalHistory,
        createdAt: expense.createdAt,
        updatedAt: expense.updatedAt,
      };
    });

    return NextResponse.json({
      message: `승인 대기 중인 지출 ${expenses.length}건`,
      data: expenses,
      meta: {
        total: expenses.length,
        userRole: session.user.role,
      },
    });
  } catch (error) {
    console.error("GET /api/expenses/pending-approvals error:", error);
    return NextResponse.json(
      { error: "승인 대기 지출 목록 조회 중 오류가 발생했습니다" },
      { status: 500 }
    );
  }
}

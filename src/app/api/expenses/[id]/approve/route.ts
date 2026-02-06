import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/db";
import { hasPermission, PERMISSIONS } from "@/lib/permissions";
import {
  getCurrentApprovalStep,
  canUserApprove,
  getNextApprovalStep,
  getRequiredApprovalSteps,
} from "@/lib/approval-workflow";

type RouteContext = {
  params: Promise<{
    id: string;
  }>;
};

/**
 * POST /api/expenses/[id]/approve
 * Approve an expense at the current approval step
 *
 * Business Rules:
 * - Only users with EXPENSE_APPROVE permission can approve
 * - User's role must match the required role for the current step
 * - Expense must be in PENDING status
 * - Approvals must be processed in sequential order
 * - When all required steps are complete, expense status changes to APPROVED
 * - Transaction is atomic to ensure data consistency
 */
export async function POST(request: NextRequest, context: RouteContext) {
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

    const { id } = await context.params;

    // Parse request body for optional comment
    let comment: string | undefined;
    try {
      const body = await request.json();
      comment = body.comment;
    } catch {
      // No body is fine
    }

    // Execute in transaction for atomicity
    const result = await prisma.$transaction(async (tx) => {
      // Find the expense with its approvals
      const expense = await tx.expense.findUnique({
        where: { id },
        include: {
          approvals: {
            orderBy: { step: "asc" },
          },
          requester: {
            select: {
              id: true,
              name: true,
              email: true,
              role: true,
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
      });

      if (!expense) {
        throw new Error("EXPENSE_NOT_FOUND");
      }

      // Check if expense is in PENDING status
      if (expense.status !== "PENDING") {
        throw new Error(`INVALID_STATUS:${expense.status}`);
      }

      // Check if expense was already rejected
      const rejectedApproval = expense.approvals.find(
        (approval) => approval.status === "REJECTED"
      );
      if (rejectedApproval) {
        throw new Error("ALREADY_REJECTED");
      }

      // Get current step that needs approval
      const currentStep = getCurrentApprovalStep(expense);
      const requiredSteps = getRequiredApprovalSteps(Number(expense.amount));

      // Check if user can approve at this step
      if (!canUserApprove(session.user.role, currentStep)) {
        throw new Error(`UNAUTHORIZED_FOR_STEP:${currentStep}`);
      }

      // Check if this step was already approved
      const existingApproval = expense.approvals.find(
        (approval) => approval.step === currentStep && approval.status === "APPROVED"
      );
      if (existingApproval) {
        throw new Error("STEP_ALREADY_APPROVED");
      }

      // Create approval record
      const approval = await tx.approval.create({
        data: {
          expenseId: id,
          approverId: session.user.id,
          status: "APPROVED",
          step: currentStep,
          comment,
        },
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
      });

      // Get next step
      const nextStep = getNextApprovalStep({
        ...expense,
        approvals: [...expense.approvals, approval],
      });

      // If no next step, all approvals are complete
      const finalStatus = nextStep === null ? "APPROVED" : "PENDING";

      // Update expense status if all approvals are complete
      const updatedExpense = await tx.expense.update({
        where: { id },
        data: {
          status: finalStatus,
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
      });

      return {
        expense: updatedExpense,
        approval,
        nextStep,
        requiredSteps,
        isComplete: nextStep === null,
      };
    });

    return NextResponse.json({
      message: result.isComplete
        ? "모든 승인이 완료되어 지출이 승인되었습니다"
        : `${result.approval.step}단계 승인이 완료되었습니다 (다음 단계: ${result.nextStep})`,
      data: {
        ...result.expense,
        amount: result.expense.amount.toString(),
        currentStep: result.approval.step,
        nextStep: result.nextStep,
        requiredSteps: result.requiredSteps,
        isComplete: result.isComplete,
      },
    });
  } catch (error) {
    console.error("POST /api/expenses/[id]/approve error:", error);

    if (error instanceof Error) {
      if (error.message === "EXPENSE_NOT_FOUND") {
        return NextResponse.json(
          { error: "지출을 찾을 수 없습니다" },
          { status: 404 }
        );
      }

      if (error.message.startsWith("INVALID_STATUS:")) {
        const status = error.message.split(":")[1];
        return NextResponse.json(
          {
            error: `지출 상태가 PENDING이 아닙니다 (현재 상태: ${status})`,
            currentStatus: status,
          },
          { status: 400 }
        );
      }

      if (error.message === "ALREADY_REJECTED") {
        return NextResponse.json(
          { error: "이미 거절된 지출입니다" },
          { status: 400 }
        );
      }

      if (error.message.startsWith("UNAUTHORIZED_FOR_STEP:")) {
        const step = error.message.split(":")[1];
        return NextResponse.json(
          {
            error: `현재 단계(${step})를 승인할 권한이 없습니다`,
            requiredStep: parseInt(step),
          },
          { status: 403 }
        );
      }

      if (error.message === "STEP_ALREADY_APPROVED") {
        return NextResponse.json(
          { error: "이미 승인된 단계입니다" },
          { status: 400 }
        );
      }
    }

    return NextResponse.json(
      { error: "지출 승인 중 오류가 발생했습니다" },
      { status: 500 }
    );
  }
}

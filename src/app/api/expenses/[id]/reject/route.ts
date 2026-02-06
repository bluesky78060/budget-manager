import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/db";
import { hasPermission, PERMISSIONS } from "@/lib/permissions";
import {
  getCurrentApprovalStep,
  canUserApprove,
} from "@/lib/approval-workflow";

type RouteContext = {
  params: Promise<{
    id: string;
  }>;
};

type RejectRequestBody = {
  comment: string;
};

/**
 * POST /api/expenses/[id]/reject
 * Reject an expense at any approval step
 *
 * Business Rules:
 * - Only users with EXPENSE_APPROVE permission can reject
 * - User's role must match the required role for the current step
 * - Expense must be in PENDING status
 * - Comment is required for rejection
 * - Rejection at any step immediately changes expense status to REJECTED
 * - No further approvals are possible after rejection
 * - Transaction is atomic to ensure data consistency
 */
export async function POST(request: NextRequest, context: RouteContext) {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json({ error: "인증이 필요합니다" }, { status: 401 });
    }

    // Check if user has permission to approve/reject expenses
    if (!hasPermission(session.user.role, PERMISSIONS.EXPENSE_APPROVE)) {
      return NextResponse.json(
        { error: "지출 거절 권한이 없습니다" },
        { status: 403 }
      );
    }

    const { id } = await context.params;

    // Parse and validate request body
    let body: RejectRequestBody;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { error: "요청 본문을 파싱할 수 없습니다" },
        { status: 400 }
      );
    }

    // Validate that comment is provided
    if (!body.comment || body.comment.trim().length === 0) {
      return NextResponse.json(
        { error: "거절 사유(comment)는 필수입니다" },
        { status: 400 }
      );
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

      // Get current step that needs action
      const currentStep = getCurrentApprovalStep(expense);

      // Check if user can reject at this step
      if (!canUserApprove(session.user.role, currentStep)) {
        throw new Error(`UNAUTHORIZED_FOR_STEP:${currentStep}`);
      }

      // Create rejection record
      const approval = await tx.approval.create({
        data: {
          expenseId: id,
          approverId: session.user.id,
          status: "REJECTED",
          step: currentStep,
          comment: body.comment.trim(),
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

      // Update expense status to REJECTED
      const updatedExpense = await tx.expense.update({
        where: { id },
        data: {
          status: "REJECTED",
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
      };
    });

    return NextResponse.json({
      message: `${result.approval.step}단계에서 지출이 거절되었습니다`,
      data: {
        ...result.expense,
        amount: result.expense.amount.toString(),
        rejectedAt: result.approval.step,
        rejectedBy: result.approval.approver,
        rejectionComment: result.approval.comment,
      },
    });
  } catch (error) {
    console.error("POST /api/expenses/[id]/reject error:", error);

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
            error: `현재 단계(${step})를 거절할 권한이 없습니다`,
            requiredStep: parseInt(step),
          },
          { status: 403 }
        );
      }
    }

    return NextResponse.json(
      { error: "지출 거절 중 오류가 발생했습니다" },
      { status: 500 }
    );
  }
}

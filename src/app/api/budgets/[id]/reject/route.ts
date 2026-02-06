import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/db";
import { hasPermission, PERMISSIONS } from "@/lib/permissions";
import { budgetRejectSchema } from "@/lib/validations/budget";

type RouteContext = {
  params: Promise<{
    id: string;
  }>;
};

/**
 * POST /api/budgets/[id]/reject
 * Reject a budget with a reason
 * Only ADMIN and ACCOUNTANT can reject budgets
 */
export async function POST(request: NextRequest, context: RouteContext) {
  const params = await context.params;
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json({ error: "인증이 필요합니다" }, { status: 401 });
    }

    // Check if user has permission to approve/reject budgets
    if (!hasPermission(session.user.role, PERMISSIONS.BUDGET_APPROVE)) {
      return NextResponse.json(
        { error: "예산 반려 권한이 없습니다. ADMIN 또는 ACCOUNTANT 역할이 필요합니다" },
        { status: 403 }
      );
    }

    const { id } = params;
    const body = await request.json();

    // Validate rejection reason
    const validationResult = budgetRejectSchema.safeParse(body);

    if (!validationResult.success) {
      const firstError = validationResult.error.issues[0];
      return NextResponse.json({ error: firstError.message }, { status: 400 });
    }

    const { reason } = validationResult.data;

    // Find the budget
    const budget = await prisma.budget.findUnique({
      where: { id },
      include: {
        category: {
          select: {
            id: true,
            name: true,
            code: true,
          },
        },
      },
    });

    if (!budget) {
      return NextResponse.json({ error: "예산을 찾을 수 없습니다" }, { status: 404 });
    }

    // Check if budget is in PENDING status
    if (budget.status !== "PENDING") {
      return NextResponse.json(
        {
          error: `예산 상태가 PENDING이 아닙니다 (현재 상태: ${budget.status})`,
          currentStatus: budget.status,
        },
        { status: 400 }
      );
    }

    // Update budget status to REJECTED and append reason to note
    const rejectionNote = budget.note
      ? `${budget.note}\n\n[반려 사유] ${reason}`
      : `[반려 사유] ${reason}`;

    const updatedBudget = await prisma.budget.update({
      where: { id },
      data: {
        status: "REJECTED",
        note: rejectionNote,
      },
      include: {
        category: {
          select: {
            id: true,
            name: true,
            code: true,
            parentId: true,
          },
        },
      },
    });

    return NextResponse.json({
      message: "예산이 반려되었습니다",
      data: {
        ...updatedBudget,
        amount: updatedBudget.amount.toString(),
        rejectedBy: {
          id: session.user.id,
          name: session.user.name,
          role: session.user.role,
        },
        rejectionReason: reason,
      },
    });
  } catch (error) {
    console.error("POST /api/budgets/[id]/reject error:", error);
    return NextResponse.json(
      { error: "예산 반려 중 오류가 발생했습니다" },
      { status: 500 }
    );
  }
}

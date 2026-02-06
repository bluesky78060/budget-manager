import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/db";
import { hasPermission, PERMISSIONS } from "@/lib/permissions";

type RouteContext = {
  params: Promise<{
    id: string;
  }>;
};

/**
 * POST /api/budgets/[id]/approve
 * Approve a budget (change status from PENDING to APPROVED)
 * Only ADMIN and ACCOUNTANT can approve budgets
 */
export async function POST(request: NextRequest, context: RouteContext) {
  const params = await context.params;
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json({ error: "인증이 필요합니다" }, { status: 401 });
    }

    // Check if user has permission to approve budgets
    if (!hasPermission(session.user.role, PERMISSIONS.BUDGET_APPROVE)) {
      return NextResponse.json(
        { error: "예산 승인 권한이 없습니다. ADMIN 또는 ACCOUNTANT 역할이 필요합니다" },
        { status: 403 }
      );
    }

    const { id } = params;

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

    // Update budget status to APPROVED
    const updatedBudget = await prisma.budget.update({
      where: { id },
      data: {
        status: "APPROVED",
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
      message: "예산이 승인되었습니다",
      data: {
        ...updatedBudget,
        amount: updatedBudget.amount.toString(),
        approvedBy: {
          id: session.user.id,
          name: session.user.name,
          role: session.user.role,
        },
      },
    });
  } catch (error) {
    console.error("POST /api/budgets/[id]/approve error:", error);
    return NextResponse.json(
      { error: "예산 승인 중 오류가 발생했습니다" },
      { status: 500 }
    );
  }
}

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
 * POST /api/expenses/[id]/cancel
 * Cancel an expense request (requester only, PENDING status only)
 * This is essentially a status change to a hypothetical CANCELLED state,
 * but since the schema only has PENDING/APPROVED/REJECTED/PAID,
 * we'll use deletion for cancellation or reject with a special comment
 */
export async function POST(request: NextRequest, context: RouteContext) {
  const params = await context.params;
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json({ error: "인증이 필요합니다" }, { status: 401 });
    }

    if (!hasPermission(session.user.role, PERMISSIONS.EXPENSE_DELETE)) {
      return NextResponse.json({ error: "권한이 없습니다" }, { status: 403 });
    }

    const { id } = params;

    const expense = await prisma.expense.findUnique({
      where: { id },
      include: {
        category: {
          select: {
            id: true,
            name: true,
            code: true,
          },
        },
        requester: {
          select: {
            id: true,
            name: true,
            email: true,
            role: true,
          },
        },
      },
    });

    if (!expense) {
      return NextResponse.json({ error: "지출을 찾을 수 없습니다" }, { status: 404 });
    }

    // Only the requester can cancel their own expense
    if (expense.requesterId !== session.user.id) {
      return NextResponse.json(
        { error: "본인이 작성한 지출 요청만 취소할 수 있습니다" },
        { status: 403 }
      );
    }

    // Only PENDING expenses can be cancelled
    if (expense.status !== "PENDING") {
      return NextResponse.json(
        {
          error: `PENDING 상태의 지출만 취소할 수 있습니다 (현재 상태: ${expense.status})`,
          currentStatus: expense.status,
        },
        { status: 400 }
      );
    }

    // Delete the expense (cancellation = deletion for PENDING requests)
    await prisma.expense.delete({
      where: { id },
    });

    return NextResponse.json({
      message: "지출 요청이 취소되었습니다",
      data: {
        id: expense.id,
        title: expense.title,
        amount: expense.amount.toString(),
        cancelledAt: new Date().toISOString(),
        cancelledBy: {
          id: session.user.id,
          name: session.user.name,
        },
      },
    });
  } catch (error) {
    console.error("POST /api/expenses/[id]/cancel error:", error);
    return NextResponse.json(
      { error: "지출 요청 취소 중 오류가 발생했습니다" },
      { status: 500 }
    );
  }
}

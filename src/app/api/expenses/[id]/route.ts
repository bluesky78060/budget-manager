import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/db";
import { hasPermission, PERMISSIONS } from "@/lib/permissions";
import { expenseUpdateSchema } from "@/lib/validations/expense";
import { Prisma } from "@prisma/client";

type RouteContext = {
  params: Promise<{
    id: string;
  }>;
};

/**
 * GET /api/expenses/[id]
 * Get a single expense with full details
 */
export async function GET(request: NextRequest, context: RouteContext) {
  const params = await context.params;
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json({ error: "인증이 필요합니다" }, { status: 401 });
    }

    if (!hasPermission(session.user.role, PERMISSIONS.EXPENSE_VIEW)) {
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
            teamId: true,
          },
        },
        attachments: {
          select: {
            id: true,
            filename: true,
            originalName: true,
            url: true,
            mimeType: true,
            size: true,
            createdAt: true,
          },
        },
        approvals: {
          include: {
            approver: {
              select: {
                id: true,
                name: true,
                role: true,
              },
            },
          },
          orderBy: {
            createdAt: "asc",
          },
        },
        transaction: {
          select: {
            id: true,
            date: true,
            type: true,
            amount: true,
            paymentMethod: true,
            balance: true,
            createdAt: true,
          },
        },
      },
    });

    if (!expense) {
      return NextResponse.json({ error: "지출을 찾을 수 없습니다" }, { status: 404 });
    }

    // Permission check: Users can only view their own expenses unless they have VIEW_ALL or VIEW_TEAM permission
    const canViewAll = hasPermission(session.user.role, PERMISSIONS.EXPENSE_VIEW_ALL);
    const canViewTeam = hasPermission(session.user.role, PERMISSIONS.EXPENSE_VIEW_TEAM);

    if (!canViewAll) {
      if (canViewTeam) {
        // Team leaders can view team members' expenses
        const userWithTeam = await prisma.user.findUnique({
          where: { id: session.user.id },
          select: { teamId: true },
        });

        if (userWithTeam?.teamId !== expense.requester.teamId) {
          return NextResponse.json({ error: "권한이 없습니다" }, { status: 403 });
        }
      } else {
        // Members can only view their own expenses
        if (expense.requesterId !== session.user.id) {
          return NextResponse.json({ error: "권한이 없습니다" }, { status: 403 });
        }
      }
    }

    return NextResponse.json({
      data: {
        ...expense,
        amount: expense.amount.toString(),
        transaction: expense.transaction
          ? {
              ...expense.transaction,
              amount: expense.transaction.amount.toString(),
              balance: expense.transaction.balance.toString(),
            }
          : null,
      },
    });
  } catch (error) {
    console.error("GET /api/expenses/[id] error:", error);
    return NextResponse.json(
      { error: "지출을 조회하는 중 오류가 발생했습니다" },
      { status: 500 }
    );
  }
}

/**
 * PATCH /api/expenses/[id]
 * Update an expense (only PENDING status allowed)
 */
export async function PATCH(request: NextRequest, context: RouteContext) {
  const params = await context.params;
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json({ error: "인증이 필요합니다" }, { status: 401 });
    }

    if (!hasPermission(session.user.role, PERMISSIONS.EXPENSE_EDIT)) {
      return NextResponse.json({ error: "권한이 없습니다" }, { status: 403 });
    }

    const { id } = params;

    const expense = await prisma.expense.findUnique({
      where: { id },
    });

    if (!expense) {
      return NextResponse.json({ error: "지출을 찾을 수 없습니다" }, { status: 404 });
    }

    // Only the requester can edit their own expense
    if (expense.requesterId !== session.user.id) {
      return NextResponse.json(
        { error: "본인이 작성한 지출 요청만 수정할 수 있습니다" },
        { status: 403 }
      );
    }

    // Only PENDING expenses can be edited
    if (expense.status !== "PENDING") {
      return NextResponse.json(
        {
          error: `PENDING 상태의 지출만 수정할 수 있습니다 (현재 상태: ${expense.status})`,
          currentStatus: expense.status,
        },
        { status: 400 }
      );
    }

    const body = await request.json();

    const validationResult = expenseUpdateSchema.safeParse(body);

    if (!validationResult.success) {
      const firstError = validationResult.error.issues[0];
      return NextResponse.json({ error: firstError.message }, { status: 400 });
    }

    const updateData: Prisma.ExpenseUpdateInput = {};

    if (validationResult.data.title !== undefined) {
      updateData.title = validationResult.data.title;
    }

    if (validationResult.data.description !== undefined) {
      updateData.description = validationResult.data.description;
    }

    if (validationResult.data.amount !== undefined) {
      updateData.amount = new Prisma.Decimal(validationResult.data.amount.toString());
    }

    if (validationResult.data.categoryId !== undefined) {
      // Verify category exists
      const category = await prisma.budgetCategory.findUnique({
        where: { id: validationResult.data.categoryId },
      });

      if (!category) {
        return NextResponse.json({ error: "존재하지 않는 카테고리입니다" }, { status: 404 });
      }

      updateData.category = {
        connect: { id: validationResult.data.categoryId },
      };
    }

    if (validationResult.data.isUrgent !== undefined) {
      updateData.isUrgent = validationResult.data.isUrgent;
    }

    const updatedExpense = await prisma.expense.update({
      where: { id },
      data: updateData,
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

    return NextResponse.json({
      message: "지출이 수정되었습니다",
      data: {
        ...updatedExpense,
        amount: updatedExpense.amount.toString(),
      },
    });
  } catch (error) {
    console.error("PATCH /api/expenses/[id] error:", error);
    return NextResponse.json(
      { error: "지출 수정 중 오류가 발생했습니다" },
      { status: 500 }
    );
  }
}

/**
 * DELETE /api/expenses/[id]
 * Delete an expense (only PENDING status allowed)
 */
export async function DELETE(request: NextRequest, context: RouteContext) {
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
    });

    if (!expense) {
      return NextResponse.json({ error: "지출을 찾을 수 없습니다" }, { status: 404 });
    }

    // Only the requester can delete their own expense
    if (expense.requesterId !== session.user.id) {
      return NextResponse.json(
        { error: "본인이 작성한 지출 요청만 삭제할 수 있습니다" },
        { status: 403 }
      );
    }

    // Only PENDING expenses can be deleted
    if (expense.status !== "PENDING") {
      return NextResponse.json(
        {
          error: `PENDING 상태의 지출만 삭제할 수 있습니다 (현재 상태: ${expense.status})`,
          currentStatus: expense.status,
        },
        { status: 400 }
      );
    }

    await prisma.expense.delete({
      where: { id },
    });

    return NextResponse.json({
      message: "지출이 삭제되었습니다",
    });
  } catch (error) {
    console.error("DELETE /api/expenses/[id] error:", error);
    return NextResponse.json(
      { error: "지출 삭제 중 오류가 발생했습니다" },
      { status: 500 }
    );
  }
}

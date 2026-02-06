import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/db";
import { hasPermission, PERMISSIONS } from "@/lib/permissions";
import { budgetUpdateSchema } from "@/lib/validations/budget";
import { Prisma } from "@prisma/client";

type RouteContext = {
  params: Promise<{
    id: string;
  }>;
};

/**
 * GET /api/budgets/[id]
 * Get a single budget with category and execution rate
 */
export async function GET(request: NextRequest, context: RouteContext) {
  const params = await context.params;
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json({ error: "인증이 필요합니다" }, { status: 401 });
    }

    if (!hasPermission(session.user.role, PERMISSIONS.BUDGET_VIEW)) {
      return NextResponse.json({ error: "권한이 없습니다" }, { status: 403 });
    }

    const { id } = params;

    const budget = await prisma.budget.findUnique({
      where: { id },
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

    if (!budget) {
      return NextResponse.json({ error: "예산을 찾을 수 없습니다" }, { status: 404 });
    }

    // Calculate execution rate (spent vs budget)
    const totalSpent = await prisma.expense.aggregate({
      where: {
        categoryId: budget.categoryId,
        status: "PAID",
        createdAt: {
          gte: budget.quarter
            ? new Date(budget.year, (budget.quarter - 1) * 3, 1)
            : new Date(budget.year, 0, 1),
          lte: budget.quarter
            ? new Date(budget.year, budget.quarter * 3, 0)
            : new Date(budget.year, 11, 31),
        },
      },
      _sum: {
        amount: true,
      },
    });

    const spent = totalSpent._sum.amount || 0;
    const budgetAmount = Number(budget.amount);
    const executionRate = budgetAmount > 0 ? (Number(spent) / budgetAmount) * 100 : 0;

    return NextResponse.json({
      data: {
        ...budget,
        amount: budget.amount.toString(),
        spent: spent.toString(),
        executionRate: Math.round(executionRate * 100) / 100,
      },
    });
  } catch (error) {
    console.error("GET /api/budgets/[id] error:", error);
    return NextResponse.json(
      { error: "예산을 조회하는 중 오류가 발생했습니다" },
      { status: 500 }
    );
  }
}

/**
 * PATCH /api/budgets/[id]
 * Update a budget (amount, note, status)
 */
export async function PATCH(request: NextRequest, context: RouteContext) {
  const params = await context.params;
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json({ error: "인증이 필요합니다" }, { status: 401 });
    }

    if (!hasPermission(session.user.role, PERMISSIONS.BUDGET_EDIT)) {
      return NextResponse.json({ error: "권한이 없습니다" }, { status: 403 });
    }

    const { id } = params;

    const budget = await prisma.budget.findUnique({
      where: { id },
    });

    if (!budget) {
      return NextResponse.json({ error: "예산을 찾을 수 없습니다" }, { status: 404 });
    }

    const body = await request.json();

    const validationResult = budgetUpdateSchema.safeParse(body);

    if (!validationResult.success) {
      const firstError = validationResult.error.issues[0];
      return NextResponse.json({ error: firstError.message }, { status: 400 });
    }

    const updateData: Prisma.BudgetUpdateInput = {};

    if (validationResult.data.amount !== undefined) {
      updateData.amount = new Prisma.Decimal(validationResult.data.amount.toString());
    }

    if (validationResult.data.status !== undefined) {
      updateData.status = validationResult.data.status;
    }

    if (validationResult.data.note !== undefined) {
      updateData.note = validationResult.data.note;
    }

    // If year, quarter, or categoryId is being updated, check for duplicates
    if (
      validationResult.data.year !== undefined ||
      validationResult.data.quarter !== undefined ||
      validationResult.data.categoryId !== undefined
    ) {
      const newYear = validationResult.data.year ?? budget.year;
      const newQuarter = validationResult.data.quarter ?? budget.quarter;
      const newCategoryId = validationResult.data.categoryId ?? budget.categoryId;

      // Only check if the combination is actually changing
      if (
        newYear !== budget.year ||
        newQuarter !== budget.quarter ||
        newCategoryId !== budget.categoryId
      ) {
        const duplicate = await prisma.budget.findFirst({
          where: {
            year: newYear,
            quarter: newQuarter,
            categoryId: newCategoryId,
            id: { not: id },
          },
        });

        if (duplicate) {
          return NextResponse.json(
            { error: "해당 연도/분기/카테고리에 이미 예산이 존재합니다" },
            { status: 409 }
          );
        }
      }

      if (validationResult.data.year !== undefined) {
        updateData.year = validationResult.data.year;
      }
      if (validationResult.data.quarter !== undefined) {
        updateData.quarter = validationResult.data.quarter;
      }
      if (validationResult.data.categoryId !== undefined) {
        updateData.category = {
          connect: { id: validationResult.data.categoryId },
        };
      }
    }

    const updatedBudget = await prisma.budget.update({
      where: { id },
      data: updateData,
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
      message: "예산이 수정되었습니다",
      data: {
        ...updatedBudget,
        amount: updatedBudget.amount.toString(),
      },
    });
  } catch (error) {
    console.error("PATCH /api/budgets/[id] error:", error);
    return NextResponse.json(
      { error: "예산 수정 중 오류가 발생했습니다" },
      { status: 500 }
    );
  }
}

/**
 * DELETE /api/budgets/[id]
 * Delete a budget
 */
export async function DELETE(request: NextRequest, context: RouteContext) {
  const params = await context.params;
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json({ error: "인증이 필요합니다" }, { status: 401 });
    }

    if (!hasPermission(session.user.role, PERMISSIONS.BUDGET_DELETE)) {
      return NextResponse.json({ error: "권한이 없습니다" }, { status: 403 });
    }

    const { id } = params;

    const budget = await prisma.budget.findUnique({
      where: { id },
    });

    if (!budget) {
      return NextResponse.json({ error: "예산을 찾을 수 없습니다" }, { status: 404 });
    }

    await prisma.budget.delete({
      where: { id },
    });

    return NextResponse.json({
      message: "예산이 삭제되었습니다",
    });
  } catch (error) {
    console.error("DELETE /api/budgets/[id] error:", error);
    return NextResponse.json(
      { error: "예산 삭제 중 오류가 발생했습니다" },
      { status: 500 }
    );
  }
}

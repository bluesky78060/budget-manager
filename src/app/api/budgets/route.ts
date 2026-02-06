import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/db";
import { hasPermission, PERMISSIONS } from "@/lib/permissions";
import { budgetCreateSchema, budgetQuerySchema } from "@/lib/validations/budget";
import { Prisma } from "@prisma/client";

/**
 * GET /api/budgets
 * List budgets with filters and pagination
 */
export async function GET(request: NextRequest) {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json({ error: "인증이 필요합니다" }, { status: 401 });
    }

    if (!hasPermission(session.user.role, PERMISSIONS.BUDGET_VIEW)) {
      return NextResponse.json({ error: "권한이 없습니다" }, { status: 403 });
    }

    const { searchParams } = new URL(request.url);
    const queryParams = Object.fromEntries(searchParams.entries());

    const validationResult = budgetQuerySchema.safeParse(queryParams);

    if (!validationResult.success) {
      const firstError = validationResult.error.issues[0];
      return NextResponse.json({ error: firstError.message }, { status: 400 });
    }

    const { year, quarter, categoryId, status, page = 1, limit = 20 } = validationResult.data;

    const where: Prisma.BudgetWhereInput = {};

    if (year !== undefined) {
      where.year = year;
    }

    if (quarter !== undefined) {
      where.quarter = quarter;
    }

    if (categoryId) {
      where.categoryId = categoryId;
    }

    if (status) {
      where.status = status;
    }

    const skip = (page - 1) * limit;

    const [budgets, total] = await Promise.all([
      prisma.budget.findMany({
        where,
        skip,
        take: limit,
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
        orderBy: [{ year: "desc" }, { quarter: "desc" }, { createdAt: "desc" }],
      }),
      prisma.budget.count({ where }),
    ]);

    // Calculate execution rate for each budget (spent vs budget)
    const budgetsWithExecutionRate = await Promise.all(
      budgets.map(async (budget) => {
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

        return {
          ...budget,
          amount: budget.amount.toString(),
          spent: spent.toString(),
          executionRate: Math.round(executionRate * 100) / 100, // Round to 2 decimals
        };
      })
    );

    return NextResponse.json({
      data: budgetsWithExecutionRate,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("GET /api/budgets error:", error);
    return NextResponse.json(
      { error: "예산 목록을 조회하는 중 오류가 발생했습니다" },
      { status: 500 }
    );
  }
}

/**
 * POST /api/budgets
 * Create a new budget
 */
export async function POST(request: NextRequest) {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json({ error: "인증이 필요합니다" }, { status: 401 });
    }

    if (!hasPermission(session.user.role, PERMISSIONS.BUDGET_CREATE)) {
      return NextResponse.json({ error: "권한이 없습니다" }, { status: 403 });
    }

    const body = await request.json();

    const validationResult = budgetCreateSchema.safeParse(body);

    if (!validationResult.success) {
      const firstError = validationResult.error.issues[0];
      return NextResponse.json({ error: firstError.message }, { status: 400 });
    }

    const { year, quarter, categoryId, amount, status = "DRAFT", note } = validationResult.data;

    // Check if category exists
    const category = await prisma.budgetCategory.findUnique({
      where: { id: categoryId },
    });

    if (!category) {
      return NextResponse.json({ error: "존재하지 않는 카테고리입니다" }, { status: 404 });
    }

    // Check for duplicate budget (year + quarter + categoryId must be unique)
    const existingBudget = await prisma.budget.findFirst({
      where: {
        year,
        quarter,
        categoryId,
      },
    });

    if (existingBudget) {
      return NextResponse.json(
        { error: "해당 연도/분기/카테고리에 이미 예산이 존재합니다" },
        { status: 409 }
      );
    }

    const budget = await prisma.budget.create({
      data: {
        year,
        quarter: quarter ?? null,
        categoryId,
        amount: new Prisma.Decimal(amount.toString()),
        status,
        note,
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

    return NextResponse.json(
      {
        message: "예산이 생성되었습니다",
        data: {
          ...budget,
          amount: budget.amount.toString(),
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/budgets error:", error);
    return NextResponse.json(
      { error: "예산 생성 중 오류가 발생했습니다" },
      { status: 500 }
    );
  }
}

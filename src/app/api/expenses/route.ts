import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/db";
import { hasPermission, PERMISSIONS } from "@/lib/permissions";
import { expenseCreateSchema, expenseQuerySchema } from "@/lib/validations/expense";
import { Prisma } from "@prisma/client";

/**
 * GET /api/expenses
 * List expenses with filters and pagination
 */
export async function GET(request: NextRequest) {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json({ error: "인증이 필요합니다" }, { status: 401 });
    }

    if (!hasPermission(session.user.role, PERMISSIONS.EXPENSE_VIEW)) {
      return NextResponse.json({ error: "권한이 없습니다" }, { status: 403 });
    }

    const { searchParams } = new URL(request.url);
    const queryParams = Object.fromEntries(searchParams.entries());

    const validationResult = expenseQuerySchema.safeParse(queryParams);

    if (!validationResult.success) {
      const firstError = validationResult.error.issues[0];
      return NextResponse.json({ error: firstError.message }, { status: 400 });
    }

    const { status, categoryId, startDate, endDate, page = 1, limit = 20 } = validationResult.data;

    const where: Prisma.ExpenseWhereInput = {};

    // Role-based filtering
    const canViewAll = hasPermission(session.user.role, PERMISSIONS.EXPENSE_VIEW_ALL);
    const canViewTeam = hasPermission(session.user.role, PERMISSIONS.EXPENSE_VIEW_TEAM);

    if (!canViewAll) {
      if (canViewTeam) {
        // Team leaders can view team expenses
        const userWithTeam = await prisma.user.findUnique({
          where: { id: session.user.id },
          select: { teamId: true },
        });

        if (userWithTeam?.teamId) {
          where.requester = {
            teamId: userWithTeam.teamId,
          };
        } else {
          // No team, can only view own expenses
          where.requesterId = session.user.id;
        }
      } else {
        // Members can only view their own expenses
        where.requesterId = session.user.id;
      }
    }

    // Apply filters
    if (status) {
      where.status = status;
    }

    if (categoryId) {
      where.categoryId = categoryId;
    }

    if (startDate || endDate) {
      where.createdAt = {};
      if (startDate) {
        where.createdAt.gte = startDate;
      }
      if (endDate) {
        where.createdAt.lte = endDate;
      }
    }

    const skip = (page - 1) * limit;

    const [expenses, total] = await Promise.all([
      prisma.expense.findMany({
        where,
        skip,
        take: limit,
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
          _count: {
            select: {
              attachments: true,
            },
          },
        },
        orderBy: [
          { isUrgent: "desc" },
          { createdAt: "desc" },
        ],
      }),
      prisma.expense.count({ where }),
    ]);

    // Convert Decimal to string for JSON serialization
    const expensesWithStringAmount = expenses.map((expense) => ({
      ...expense,
      amount: expense.amount.toString(),
    }));

    return NextResponse.json({
      data: expensesWithStringAmount,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("GET /api/expenses error:", error);
    return NextResponse.json(
      { error: "지출 목록을 조회하는 중 오류가 발생했습니다" },
      { status: 500 }
    );
  }
}

/**
 * POST /api/expenses
 * Create a new expense request
 */
export async function POST(request: NextRequest) {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json({ error: "인증이 필요합니다" }, { status: 401 });
    }

    if (!hasPermission(session.user.role, PERMISSIONS.EXPENSE_CREATE)) {
      return NextResponse.json({ error: "권한이 없습니다" }, { status: 403 });
    }

    const body = await request.json();

    const validationResult = expenseCreateSchema.safeParse(body);

    if (!validationResult.success) {
      const firstError = validationResult.error.issues[0];
      return NextResponse.json({ error: firstError.message }, { status: 400 });
    }

    const { title, description, amount, categoryId, isUrgent = false } = validationResult.data;

    // Check if category exists
    const category = await prisma.budgetCategory.findUnique({
      where: { id: categoryId },
    });

    if (!category) {
      return NextResponse.json({ error: "존재하지 않는 카테고리입니다" }, { status: 404 });
    }

    const expense = await prisma.expense.create({
      data: {
        title,
        description,
        amount: new Prisma.Decimal(amount.toString()),
        categoryId,
        requesterId: session.user.id,
        isUrgent,
        status: "PENDING",
      },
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

    return NextResponse.json(
      {
        message: "지출 요청이 생성되었습니다",
        data: {
          ...expense,
          amount: expense.amount.toString(),
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/expenses error:", error);
    return NextResponse.json(
      { error: "지출 요청 생성 중 오류가 발생했습니다" },
      { status: 500 }
    );
  }
}

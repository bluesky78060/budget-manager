import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/db";
import { hasPermission, PERMISSIONS } from "@/lib/permissions";
import { transactionCreateSchema, transactionQuerySchema } from "@/lib/validations/transaction";
import { calculateNewBalance, recalculateBalances } from "@/lib/balance";
import { Prisma } from "@prisma/client";

/**
 * GET /api/transactions
 * List transactions with filters and pagination
 */
export async function GET(request: NextRequest) {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json({ error: "인증이 필요합니다" }, { status: 401 });
    }

    if (!hasPermission(session.user.role, PERMISSIONS.TRANSACTION_VIEW)) {
      return NextResponse.json({ error: "권한이 없습니다" }, { status: 403 });
    }

    const { searchParams } = new URL(request.url);
    const queryParams = Object.fromEntries(searchParams.entries());

    const validationResult = transactionQuerySchema.safeParse(queryParams);

    if (!validationResult.success) {
      const firstError = validationResult.error.issues[0];
      return NextResponse.json({ error: firstError.message }, { status: 400 });
    }

    const { type, paymentMethod, startDate, endDate, page = 1, limit = 20 } = validationResult.data;

    const where: Prisma.TransactionWhereInput = {};

    // Apply filters
    if (type) {
      where.type = type;
    }

    if (paymentMethod) {
      where.paymentMethod = paymentMethod;
    }

    if (startDate || endDate) {
      where.date = {};
      if (startDate) {
        where.date.gte = startDate;
      }
      if (endDate) {
        where.date.lte = endDate;
      }
    }

    const skip = (page - 1) * limit;

    const [transactions, total] = await Promise.all([
      prisma.transaction.findMany({
        where,
        skip,
        take: limit,
        include: {
          expense: {
            select: {
              id: true,
              title: true,
              status: true,
            },
          },
          _count: {
            select: {
              attachments: true,
            },
          },
        },
        orderBy: [{ date: "desc" }, { createdAt: "desc" }],
      }),
      prisma.transaction.count({ where }),
    ]);

    // Convert Decimal to string for JSON serialization
    const transactionsWithStringAmount = transactions.map((transaction) => ({
      ...transaction,
      amount: transaction.amount.toString(),
      balance: transaction.balance.toString(),
    }));

    return NextResponse.json({
      data: transactionsWithStringAmount,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("GET /api/transactions error:", error);
    return NextResponse.json(
      { error: "출납 기록 목록을 조회하는 중 오류가 발생했습니다" },
      { status: 500 }
    );
  }
}

/**
 * POST /api/transactions
 * Create a new transaction
 * Only ADMIN and ACCOUNTANT can create transactions
 */
export async function POST(request: NextRequest) {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json({ error: "인증이 필요합니다" }, { status: 401 });
    }

    if (!hasPermission(session.user.role, PERMISSIONS.TRANSACTION_CREATE)) {
      return NextResponse.json({ error: "권한이 없습니다" }, { status: 403 });
    }

    const body = await request.json();

    const validationResult = transactionCreateSchema.safeParse(body);

    if (!validationResult.success) {
      const firstError = validationResult.error.issues[0];
      return NextResponse.json({ error: firstError.message }, { status: 400 });
    }

    const { date, type, amount, description, paymentMethod, expenseId } = validationResult.data;

    // If expenseId is provided, validate it exists and is not already linked to a transaction
    if (expenseId) {
      const expense = await prisma.expense.findUnique({
        where: { id: expenseId },
        include: {
          transaction: true,
        },
      });

      if (!expense) {
        return NextResponse.json({ error: "존재하지 않는 지출입니다" }, { status: 404 });
      }

      if (expense.transaction) {
        return NextResponse.json(
          { error: "이미 출납 기록과 연결된 지출입니다" },
          { status: 400 }
        );
      }
    }

    // Calculate balance for the new transaction
    const amountDecimal = new Prisma.Decimal(amount.toString());
    const balance = await calculateNewBalance(type, amountDecimal);

    // Create transaction
    const transaction = await prisma.transaction.create({
      data: {
        date,
        type,
        amount: amountDecimal,
        description,
        paymentMethod,
        balance,
        expenseId: expenseId || null,
      },
      include: {
        expense: {
          select: {
            id: true,
            title: true,
            status: true,
          },
        },
      },
    });

    // Recalculate balances for all transactions after this date
    await recalculateBalances(date);

    return NextResponse.json(
      {
        message: "출납 기록이 생성되었습니다",
        data: {
          ...transaction,
          amount: transaction.amount.toString(),
          balance: transaction.balance.toString(),
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/transactions error:", error);
    return NextResponse.json(
      { error: "출납 기록 생성 중 오류가 발생했습니다" },
      { status: 500 }
    );
  }
}

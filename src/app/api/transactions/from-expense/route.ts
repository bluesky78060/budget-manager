import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/db";
import { hasPermission, PERMISSIONS } from "@/lib/permissions";
import { fromExpenseSchema } from "@/lib/validations/transaction";
import { calculateNewBalance, recalculateBalances } from "@/lib/balance";
import { Prisma, TransactionType, ExpenseStatus } from "@prisma/client";

/**
 * POST /api/transactions/from-expense
 * Convert an approved expense to a transaction
 * - Creates a transaction linked to the expense
 * - Updates expense status to PAID
 * - Only ADMIN and ACCOUNTANT can perform this action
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

    const validationResult = fromExpenseSchema.safeParse(body);

    if (!validationResult.success) {
      const firstError = validationResult.error.issues[0];
      return NextResponse.json({ error: firstError.message }, { status: 400 });
    }

    const { expenseId, date, paymentMethod, description } = validationResult.data;

    // Get the expense with related data
    const expense = await prisma.expense.findUnique({
      where: { id: expenseId },
      include: {
        transaction: true,
        category: {
          select: {
            name: true,
          },
        },
      },
    });

    if (!expense) {
      return NextResponse.json({ error: "존재하지 않는 지출입니다" }, { status: 404 });
    }

    // Check if expense is approved
    if (expense.status !== ExpenseStatus.APPROVED) {
      return NextResponse.json(
        { error: "승인된 지출만 출납 기록으로 변환할 수 있습니다" },
        { status: 400 }
      );
    }

    // Check if expense already has a transaction
    if (expense.transaction) {
      return NextResponse.json(
        { error: "이미 출납 기록과 연결된 지출입니다" },
        { status: 400 }
      );
    }

    // Use transaction to ensure atomicity
    const result = await prisma.$transaction(async (tx) => {
      // Calculate balance for the new transaction
      const balance = await calculateNewBalance(TransactionType.EXPENSE, expense.amount);

      // Create transaction
      const transaction = await tx.transaction.create({
        data: {
          date,
          type: TransactionType.EXPENSE,
          amount: expense.amount,
          description:
            description ||
            `${expense.title}${expense.category ? ` (${expense.category.name})` : ""}`,
          paymentMethod,
          balance,
          expenseId,
        },
        include: {
          expense: {
            select: {
              id: true,
              title: true,
              amount: true,
              status: true,
            },
          },
        },
      });

      // Update expense status to PAID
      await tx.expense.update({
        where: { id: expenseId },
        data: {
          status: ExpenseStatus.PAID,
        },
      });

      return transaction;
    });

    // Recalculate balances for all transactions after this date
    await recalculateBalances(date);

    return NextResponse.json(
      {
        message: "지출이 출납 기록으로 변환되었습니다",
        data: {
          ...result,
          amount: result.amount.toString(),
          balance: result.balance.toString(),
          expense: result.expense
            ? {
                ...result.expense,
                amount: result.expense.amount.toString(),
              }
            : null,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/transactions/from-expense error:", error);
    return NextResponse.json(
      { error: "지출을 출납 기록으로 변환하는 중 오류가 발생했습니다" },
      { status: 500 }
    );
  }
}

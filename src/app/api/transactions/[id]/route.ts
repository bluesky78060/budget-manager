import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/db";
import { hasPermission, PERMISSIONS } from "@/lib/permissions";
import { transactionUpdateSchema } from "@/lib/validations/transaction";
import { recalculateBalances } from "@/lib/balance";
import { Prisma } from "@prisma/client";

type RouteContext = {
  params: Promise<{
    id: string;
  }>;
};

/**
 * GET /api/transactions/[id]
 * Get a single transaction by ID
 */
export async function GET(request: NextRequest, context: RouteContext) {
  const params = await context.params;
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json({ error: "인증이 필요합니다" }, { status: 401 });
    }

    if (!hasPermission(session.user.role, PERMISSIONS.TRANSACTION_VIEW)) {
      return NextResponse.json({ error: "권한이 없습니다" }, { status: 403 });
    }

    const transaction = await prisma.transaction.findUnique({
      where: { id: params.id },
      include: {
        expense: {
          select: {
            id: true,
            title: true,
            amount: true,
            status: true,
            category: {
              select: {
                id: true,
                name: true,
                code: true,
              },
            },
          },
        },
        attachments: true,
      },
    });

    if (!transaction) {
      return NextResponse.json({ error: "출납 기록을 찾을 수 없습니다" }, { status: 404 });
    }

    // Convert Decimal to string for JSON serialization
    return NextResponse.json({
      data: {
        ...transaction,
        amount: transaction.amount.toString(),
        balance: transaction.balance.toString(),
        expense: transaction.expense
          ? {
              ...transaction.expense,
              amount: transaction.expense.amount.toString(),
            }
          : null,
      },
    });
  } catch (error) {
    console.error("GET /api/transactions/[id] error:", error);
    return NextResponse.json(
      { error: "출납 기록을 조회하는 중 오류가 발생했습니다" },
      { status: 500 }
    );
  }
}

/**
 * PATCH /api/transactions/[id]
 * Update a transaction
 * Only ADMIN and ACCOUNTANT can update transactions
 * Recalculates balances after update
 */
export async function PATCH(request: NextRequest, context: RouteContext) {
  const params = await context.params;
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json({ error: "인증이 필요합니다" }, { status: 401 });
    }

    if (!hasPermission(session.user.role, PERMISSIONS.TRANSACTION_EDIT)) {
      return NextResponse.json({ error: "권한이 없습니다" }, { status: 403 });
    }

    const body = await request.json();

    const validationResult = transactionUpdateSchema.safeParse(body);

    if (!validationResult.success) {
      const firstError = validationResult.error.issues[0];
      return NextResponse.json({ error: firstError.message }, { status: 400 });
    }

    const { date, type, amount, description, paymentMethod, expenseId } = validationResult.data;

    // Check if transaction exists
    const existingTransaction = await prisma.transaction.findUnique({
      where: { id: params.id },
    });

    if (!existingTransaction) {
      return NextResponse.json({ error: "출납 기록을 찾을 수 없습니다" }, { status: 404 });
    }

    // If expenseId is being updated, validate it
    if (expenseId !== undefined && expenseId !== null) {
      const expense = await prisma.expense.findUnique({
        where: { id: expenseId },
        include: {
          transaction: true,
        },
      });

      if (!expense) {
        return NextResponse.json({ error: "존재하지 않는 지출입니다" }, { status: 404 });
      }

      // Check if expense is already linked to a different transaction
      if (expense.transaction && expense.transaction.id !== params.id) {
        return NextResponse.json(
          { error: "이미 다른 출납 기록과 연결된 지출입니다" },
          { status: 400 }
        );
      }
    }

    // Prepare update data
    const updateData: Prisma.TransactionUpdateInput = {};

    if (date !== undefined) updateData.date = date;
    if (type !== undefined) updateData.type = type;
    if (amount !== undefined) updateData.amount = new Prisma.Decimal(amount.toString());
    if (description !== undefined) updateData.description = description;
    if (paymentMethod !== undefined) updateData.paymentMethod = paymentMethod;
    if (expenseId !== undefined) {
      updateData.expense = expenseId ? { connect: { id: expenseId } } : { disconnect: true };
    }

    // Update transaction
    const transaction = await prisma.transaction.update({
      where: { id: params.id },
      data: updateData,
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

    // Recalculate balances from the earliest affected date
    const recalcDate =
      date && date < existingTransaction.date ? date : existingTransaction.date;
    await recalculateBalances(recalcDate);

    return NextResponse.json({
      message: "출납 기록이 수정되었습니다",
      data: {
        ...transaction,
        amount: transaction.amount.toString(),
        balance: transaction.balance.toString(),
      },
    });
  } catch (error) {
    console.error("PATCH /api/transactions/[id] error:", error);
    return NextResponse.json(
      { error: "출납 기록 수정 중 오류가 발생했습니다" },
      { status: 500 }
    );
  }
}

/**
 * DELETE /api/transactions/[id]
 * Delete a transaction
 * Only ADMIN and ACCOUNTANT can delete transactions
 * Recalculates balances after deletion
 */
export async function DELETE(request: NextRequest, context: RouteContext) {
  const params = await context.params;
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json({ error: "인증이 필요합니다" }, { status: 401 });
    }

    if (!hasPermission(session.user.role, PERMISSIONS.TRANSACTION_DELETE)) {
      return NextResponse.json({ error: "권한이 없습니다" }, { status: 403 });
    }

    // Check if transaction exists
    const transaction = await prisma.transaction.findUnique({
      where: { id: params.id },
    });

    if (!transaction) {
      return NextResponse.json({ error: "출납 기록을 찾을 수 없습니다" }, { status: 404 });
    }

    // Delete transaction
    await prisma.transaction.delete({
      where: { id: params.id },
    });

    // Recalculate balances from the deleted transaction's date
    await recalculateBalances(transaction.date);

    return NextResponse.json({
      message: "출납 기록이 삭제되었습니다",
    });
  } catch (error) {
    console.error("DELETE /api/transactions/[id] error:", error);
    return NextResponse.json(
      { error: "출납 기록 삭제 중 오류가 발생했습니다" },
      { status: 500 }
    );
  }
}

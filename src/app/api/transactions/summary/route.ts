import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/db";
import { hasPermission, PERMISSIONS } from "@/lib/permissions";
import { getCurrentBalance } from "@/lib/balance";
import { Prisma, TransactionType, PaymentMethod } from "@prisma/client";
import { z } from "zod";

const summaryQuerySchema = z.object({
  startDate: z.string().optional().transform((val) => (val ? new Date(val) : undefined)),
  endDate: z.string().optional().transform((val) => (val ? new Date(val) : undefined)),
});

/**
 * GET /api/transactions/summary
 * Get transaction summary statistics
 * - Total income and expense for the period
 * - Current balance
 * - Breakdown by payment method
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

    const validationResult = summaryQuerySchema.safeParse(queryParams);

    if (!validationResult.success) {
      const firstError = validationResult.error.issues[0];
      return NextResponse.json({ error: firstError.message }, { status: 400 });
    }

    const { startDate, endDate } = validationResult.data;

    const where: Prisma.TransactionWhereInput = {};

    if (startDate || endDate) {
      where.date = {};
      if (startDate) {
        where.date.gte = startDate;
      }
      if (endDate) {
        where.date.lte = endDate;
      }
    }

    // Get current balance
    const currentBalance = await getCurrentBalance();

    // Get total income and expense for the period
    const [incomeTransactions, expenseTransactions] = await Promise.all([
      prisma.transaction.aggregate({
        where: {
          ...where,
          type: TransactionType.INCOME,
        },
        _sum: {
          amount: true,
        },
        _count: true,
      }),
      prisma.transaction.aggregate({
        where: {
          ...where,
          type: TransactionType.EXPENSE,
        },
        _sum: {
          amount: true,
        },
        _count: true,
      }),
    ]);

    // Get breakdown by payment method
    const paymentMethodStats = await Promise.all(
      Object.values(PaymentMethod).map(async (method) => {
        const [income, expense] = await Promise.all([
          prisma.transaction.aggregate({
            where: {
              ...where,
              type: TransactionType.INCOME,
              paymentMethod: method,
            },
            _sum: {
              amount: true,
            },
            _count: true,
          }),
          prisma.transaction.aggregate({
            where: {
              ...where,
              type: TransactionType.EXPENSE,
              paymentMethod: method,
            },
            _sum: {
              amount: true,
            },
            _count: true,
          }),
        ]);

        return {
          method,
          income: {
            total: income._sum.amount?.toString() ?? "0",
            count: income._count,
          },
          expense: {
            total: expense._sum.amount?.toString() ?? "0",
            count: expense._count,
          },
        };
      })
    );

    return NextResponse.json({
      data: {
        currentBalance: currentBalance.toString(),
        period: {
          startDate: startDate?.toISOString() ?? null,
          endDate: endDate?.toISOString() ?? null,
        },
        totals: {
          income: {
            total: incomeTransactions._sum.amount?.toString() ?? "0",
            count: incomeTransactions._count,
          },
          expense: {
            total: expenseTransactions._sum.amount?.toString() ?? "0",
            count: expenseTransactions._count,
          },
          net: (
            (incomeTransactions._sum.amount ?? new Prisma.Decimal(0)).sub(
              expenseTransactions._sum.amount ?? new Prisma.Decimal(0)
            )
          ).toString(),
        },
        byPaymentMethod: paymentMethodStats,
      },
    });
  } catch (error) {
    console.error("GET /api/transactions/summary error:", error);
    return NextResponse.json(
      { error: "요약 정보를 조회하는 중 오류가 발생했습니다" },
      { status: 500 }
    );
  }
}

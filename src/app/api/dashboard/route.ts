import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/db";
import { hasPermission, PERMISSIONS } from "@/lib/permissions";
import { Prisma } from "@prisma/client";

/**
 * GET /api/dashboard
 * Get dashboard statistics and overview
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

    const currentYear = new Date().getFullYear();
    const currentMonth = new Date().getMonth() + 1;
    const firstDayOfMonth = new Date(currentYear, currentMonth - 1, 1);
    const lastDayOfMonth = new Date(currentYear, currentMonth, 0, 23, 59, 59, 999);

    // Role-based filtering for expenses
    const canViewAll = hasPermission(session.user.role, PERMISSIONS.EXPENSE_VIEW_ALL);
    const canViewTeam = hasPermission(session.user.role, PERMISSIONS.EXPENSE_VIEW_TEAM);

    const expenseWhere: Prisma.ExpenseWhereInput = {};

    if (!canViewAll) {
      if (canViewTeam) {
        const userWithTeam = await prisma.user.findUnique({
          where: { id: session.user.id },
          select: { teamId: true },
        });

        if (userWithTeam?.teamId) {
          expenseWhere.requester = {
            teamId: userWithTeam.teamId,
          };
        } else {
          expenseWhere.requesterId = session.user.id;
        }
      } else {
        expenseWhere.requesterId = session.user.id;
      }
    }

    // Parallel queries for dashboard data
    const [
      budgets,
      expenses,
      pendingExpenses,
      approvedExpenses,
      transactions,
      latestTransaction,
    ] = await Promise.all([
      // Get total budget for current year
      prisma.budget.findMany({
        where: {
          year: currentYear,
          status: "APPROVED",
        },
        select: {
          amount: true,
        },
      }),

      // Get all expenses
      prisma.expense.findMany({
        where: expenseWhere,
        select: {
          amount: true,
          status: true,
        },
      }),

      // Count pending expenses
      prisma.expense.count({
        where: {
          ...expenseWhere,
          status: "PENDING",
        },
      }),

      // Count approved expenses
      prisma.expense.count({
        where: {
          ...expenseWhere,
          status: "APPROVED",
        },
      }),

      // Get monthly transactions
      prisma.transaction.findMany({
        where: {
          date: {
            gte: firstDayOfMonth,
            lte: lastDayOfMonth,
          },
        },
        select: {
          amount: true,
          type: true,
        },
      }),

      // Get latest transaction for current balance
      prisma.transaction.findFirst({
        orderBy: {
          date: "desc",
        },
        select: {
          balance: true,
        },
      }),
    ]);

    // Calculate budget statistics
    const totalBudget = budgets.reduce(
      (sum, budget) => sum + Number(budget.amount),
      0
    );

    const usedBudget = expenses
      .filter((e) => e.status === "APPROVED" || e.status === "PAID")
      .reduce((sum, expense) => sum + Number(expense.amount), 0);

    const remainingBudget = totalBudget - usedBudget;
    const executionRate = totalBudget > 0 ? (usedBudget / totalBudget) * 100 : 0;

    // Calculate expense statistics
    const totalExpenseAmount = expenses.reduce(
      (sum, expense) => sum + Number(expense.amount),
      0
    );

    // Calculate transaction statistics
    const monthlyIncome = transactions
      .filter((t) => t.type === "INCOME")
      .reduce((sum, t) => sum + Number(t.amount), 0);

    const monthlyExpense = transactions
      .filter((t) => t.type === "EXPENSE")
      .reduce((sum, t) => sum + Number(t.amount), 0);

    const currentBalance = latestTransaction
      ? Number(latestTransaction.balance)
      : 0;

    // Count pending approvals (only for users with approval permission)
    const canApprove = hasPermission(session.user.role, PERMISSIONS.EXPENSE_APPROVE);
    const pendingApprovals = canApprove
      ? await prisma.expense.count({
          where: {
            status: "PENDING",
          },
        })
      : 0;

    return NextResponse.json({
      data: {
        // 예산 현황
        totalBudget,
        usedBudget,
        remainingBudget,
        executionRate,

        // 지출 현황
        pendingExpenses,
        approvedExpenses,
        totalExpenseAmount,

        // 출납 현황
        currentBalance,
        monthlyIncome,
        monthlyExpense,

        // 승인 대기
        pendingApprovals,
      },
    });
  } catch (error) {
    console.error("GET /api/dashboard error:", error);
    return NextResponse.json(
      { error: "대시보드 데이터를 조회하는 중 오류가 발생했습니다" },
      { status: 500 }
    );
  }
}

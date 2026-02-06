import { Prisma } from "@prisma/client";
import { prisma } from "./db";

type Decimal = Prisma.Decimal;

/**
 * Report generation utility for budget manager
 * Provides functions to generate various types of financial reports
 */

// ============================================
// Type Definitions
// ============================================

export interface ReportPeriod {
  startDate: Date;
  endDate: Date;
}

export interface BudgetExecutionReport {
  period: ReportPeriod;
  year: number;
  quarter?: number;
  categories: Array<{
    categoryId: string;
    categoryName: string;
    categoryCode: string;
    budgetAmount: string;
    executedAmount: string;
    executionRate: number;
    remaining: string;
    isOverBudget: boolean;
  }>;
  totalBudget: string;
  totalExecuted: string;
  overallRate: number;
  totalRemaining: string;
}

export interface IncomeExpenseReport {
  period: ReportPeriod;
  totalIncome: string;
  totalExpense: string;
  netAmount: string;
  byMonth: Array<{
    month: string;
    income: string;
    expense: string;
    net: string;
  }>;
  byPaymentMethod: Array<{
    method: string;
    income: string;
    expense: string;
    total: string;
  }>;
  transactionCount: {
    income: number;
    expense: number;
    total: number;
  };
}

export interface CategoryReport {
  period: ReportPeriod;
  type: "INCOME" | "EXPENSE";
  categories: Array<{
    categoryId: string;
    categoryName: string;
    categoryCode: string;
    totalAmount: string;
    percentage: number;
    transactionCount: number;
    averageAmount: string;
  }>;
  totalAmount: string;
  categoryCount: number;
}

export interface SummaryReport {
  period: ReportPeriod;
  budgetExecution: {
    totalBudget: string;
    totalExecuted: string;
    executionRate: number;
    categoriesOverBudget: number;
  };
  cashFlow: {
    income: string;
    expense: string;
    net: string;
  };
  topCategories: {
    expenses: Array<{
      categoryName: string;
      amount: string;
      percentage: number;
    }>;
    income: Array<{
      categoryName: string;
      amount: string;
      percentage: number;
    }>;
  };
  trends: {
    monthlyExpenses: Array<{
      month: string;
      amount: string;
    }>;
  };
}

// ============================================
// Helper Functions
// ============================================

/**
 * Validate date range
 */
function validateDateRange(startDate: Date, endDate: Date): void {
  if (startDate > endDate) {
    throw new Error("시작일은 종료일보다 이전이어야 합니다");
  }

  const now = new Date();
  if (startDate > now) {
    throw new Error("시작일은 현재 날짜보다 이전이어야 합니다");
  }
}

/**
 * Get quarter start and end dates
 */
function getQuarterDates(year: number, quarter: number): ReportPeriod {
  const startMonth = (quarter - 1) * 3;
  const endMonth = quarter * 3;

  return {
    startDate: new Date(year, startMonth, 1),
    endDate: new Date(year, endMonth, 0, 23, 59, 59, 999),
  };
}

/**
 * Get year start and end dates
 */
function getYearDates(year: number): ReportPeriod {
  return {
    startDate: new Date(year, 0, 1),
    endDate: new Date(year, 11, 31, 23, 59, 59, 999),
  };
}

/**
 * Calculate percentage safely
 */
function calculatePercentage(part: number, total: number): number {
  if (total === 0) return 0;
  return Math.round((part / total) * 10000) / 100; // Round to 2 decimals
}

/**
 * Format Decimal to string
 */
function formatDecimal(value: Decimal | null | undefined): string {
  if (!value) return "0";
  return value.toString();
}

/**
 * Add Decimals safely
 */
function addDecimals(a: Decimal | null, b: Decimal | null): Decimal {
  const aValue = a || new Prisma.Decimal(0);
  const bValue = b || new Prisma.Decimal(0);
  return aValue.add(bValue);
}

// ============================================
// Report Generation Functions
// ============================================

/**
 * Generate Budget Execution Report
 * Compares budgeted amounts vs actual expenses for a given period
 */
export async function generateBudgetExecutionReport(
  year: number,
  quarter?: number
): Promise<BudgetExecutionReport> {
  // Determine period
  const period = quarter ? getQuarterDates(year, quarter) : getYearDates(year);
  validateDateRange(period.startDate, period.endDate);

  // Get budgets for the period
  const budgets = await prisma.budget.findMany({
    where: {
      year,
      quarter: quarter ?? null,
      status: "APPROVED",
    },
    include: {
      category: {
        select: {
          id: true,
          name: true,
          code: true,
        },
      },
    },
  });

  // Calculate execution for each budget category
  const categories = await Promise.all(
    budgets.map(async (budget) => {
      // Get total expenses for this category in the period
      const expenseAggregate = await prisma.expense.aggregate({
        where: {
          categoryId: budget.categoryId,
          status: "PAID",
          createdAt: {
            gte: period.startDate,
            lte: period.endDate,
          },
        },
        _sum: {
          amount: true,
        },
      });

      const budgetAmount = budget.amount;
      const executedAmount = expenseAggregate._sum.amount || new Prisma.Decimal(0);
      const remaining = budgetAmount.sub(executedAmount);
      const executionRate = calculatePercentage(
        Number(executedAmount),
        Number(budgetAmount)
      );

      return {
        categoryId: budget.category.id,
        categoryName: budget.category.name,
        categoryCode: budget.category.code,
        budgetAmount: formatDecimal(budgetAmount),
        executedAmount: formatDecimal(executedAmount),
        executionRate,
        remaining: formatDecimal(remaining),
        isOverBudget: remaining.isNegative(),
      };
    })
  );

  // Calculate totals
  const totalBudget = budgets.reduce(
    (sum, b) => sum.add(b.amount),
    new Prisma.Decimal(0)
  );

  const totalExecuted = categories.reduce(
    (sum, c) => sum.add(new Prisma.Decimal(c.executedAmount)),
    new Prisma.Decimal(0)
  );

  const overallRate = calculatePercentage(Number(totalExecuted), Number(totalBudget));
  const totalRemaining = totalBudget.sub(totalExecuted);

  return {
    period,
    year,
    quarter,
    categories,
    totalBudget: formatDecimal(totalBudget),
    totalExecuted: formatDecimal(totalExecuted),
    overallRate,
    totalRemaining: formatDecimal(totalRemaining),
  };
}

/**
 * Generate Income/Expense Report
 * Shows cash flow analysis for a period
 */
export async function generateIncomeExpenseReport(
  period: ReportPeriod
): Promise<IncomeExpenseReport> {
  validateDateRange(period.startDate, period.endDate);

  // Get all transactions in period
  const [incomeAggregate, expenseAggregate, transactions] = await Promise.all([
    prisma.transaction.aggregate({
      where: {
        type: "INCOME",
        date: {
          gte: period.startDate,
          lte: period.endDate,
        },
      },
      _sum: { amount: true },
      _count: true,
    }),
    prisma.transaction.aggregate({
      where: {
        type: "EXPENSE",
        date: {
          gte: period.startDate,
          lte: period.endDate,
        },
      },
      _sum: { amount: true },
      _count: true,
    }),
    prisma.transaction.findMany({
      where: {
        date: {
          gte: period.startDate,
          lte: period.endDate,
        },
      },
      select: {
        date: true,
        type: true,
        amount: true,
        paymentMethod: true,
      },
    }),
  ]);

  const totalIncome = incomeAggregate._sum.amount || new Prisma.Decimal(0);
  const totalExpense = expenseAggregate._sum.amount || new Prisma.Decimal(0);
  const netAmount = totalIncome.sub(totalExpense);

  // Group by month
  const monthlyMap = new Map<string, { income: Decimal; expense: Decimal }>();
  transactions.forEach((t) => {
    const monthKey = t.date.toISOString().substring(0, 7); // YYYY-MM
    const existing = monthlyMap.get(monthKey) || {
      income: new Prisma.Decimal(0),
      expense: new Prisma.Decimal(0),
    };

    if (t.type === "INCOME") {
      existing.income = existing.income.add(t.amount);
    } else {
      existing.expense = existing.expense.add(t.amount);
    }

    monthlyMap.set(monthKey, existing);
  });

  const byMonth = Array.from(monthlyMap.entries())
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([month, data]) => ({
      month,
      income: formatDecimal(data.income),
      expense: formatDecimal(data.expense),
      net: formatDecimal(data.income.sub(data.expense)),
    }));

  // Group by payment method
  const paymentMethodMap = new Map<string, { income: Decimal; expense: Decimal }>();
  transactions.forEach((t) => {
    const existing = paymentMethodMap.get(t.paymentMethod) || {
      income: new Prisma.Decimal(0),
      expense: new Prisma.Decimal(0),
    };

    if (t.type === "INCOME") {
      existing.income = existing.income.add(t.amount);
    } else {
      existing.expense = existing.expense.add(t.amount);
    }

    paymentMethodMap.set(t.paymentMethod, existing);
  });

  const byPaymentMethod = Array.from(paymentMethodMap.entries()).map(
    ([method, data]) => ({
      method,
      income: formatDecimal(data.income),
      expense: formatDecimal(data.expense),
      total: formatDecimal(data.income.sub(data.expense)),
    })
  );

  return {
    period,
    totalIncome: formatDecimal(totalIncome),
    totalExpense: formatDecimal(totalExpense),
    netAmount: formatDecimal(netAmount),
    byMonth,
    byPaymentMethod,
    transactionCount: {
      income: incomeAggregate._count,
      expense: expenseAggregate._count,
      total: incomeAggregate._count + expenseAggregate._count,
    },
  };
}

/**
 * Generate Category Report
 * Analyzes spending/income by category
 */
export async function generateCategoryReport(
  period: ReportPeriod,
  type: "INCOME" | "EXPENSE"
): Promise<CategoryReport> {
  validateDateRange(period.startDate, period.endDate);

  // Get transactions grouped by category
  const categoryData = await prisma.transaction.groupBy({
    by: ["type"],
    where: {
      type,
      date: {
        gte: period.startDate,
        lte: period.endDate,
      },
    },
    _sum: {
      amount: true,
    },
    _count: true,
  });

  // Get expenses by category (for EXPENSE type)
  let categories: CategoryReport["categories"] = [];

  if (type === "EXPENSE") {
    const expensesByCategory = await prisma.expense.groupBy({
      by: ["categoryId"],
      where: {
        status: "PAID",
        createdAt: {
          gte: period.startDate,
          lte: period.endDate,
        },
      },
      _sum: {
        amount: true,
      },
      _count: true,
    });

    const categoryIds = expensesByCategory.map((e) => e.categoryId);
    const categoryDetails = await prisma.budgetCategory.findMany({
      where: {
        id: {
          in: categoryIds,
        },
      },
    });

    const categoryMap = new Map(categoryDetails.map((c) => [c.id, c]));
    const totalAmount =
      expensesByCategory.reduce(
        (sum, e) => sum.add(e._sum.amount || new Prisma.Decimal(0)),
        new Prisma.Decimal(0)
      ) || new Prisma.Decimal(0);

    categories = expensesByCategory.map((e) => {
      const category = categoryMap.get(e.categoryId);
      const amount = e._sum.amount || new Prisma.Decimal(0);
      const count = e._count;

      return {
        categoryId: e.categoryId,
        categoryName: category?.name || "Unknown",
        categoryCode: category?.code || "",
        totalAmount: formatDecimal(amount),
        percentage: calculatePercentage(Number(amount), Number(totalAmount)),
        transactionCount: count,
        averageAmount: formatDecimal(amount.div(count || 1)),
      };
    });
  } else {
    // For INCOME, we don't have category breakdown in current schema
    // Return aggregated data
    const total = categoryData[0]?._sum.amount || new Prisma.Decimal(0);
    const count = categoryData[0]?._count || 0;

    categories = [
      {
        categoryId: "income",
        categoryName: "수입",
        categoryCode: "INCOME",
        totalAmount: formatDecimal(total),
        percentage: 100,
        transactionCount: count,
        averageAmount: formatDecimal(total.div(count || 1)),
      },
    ];
  }

  const totalAmount = categories.reduce(
    (sum, c) => sum.add(new Prisma.Decimal(c.totalAmount)),
    new Prisma.Decimal(0)
  );

  return {
    period,
    type,
    categories,
    totalAmount: formatDecimal(totalAmount),
    categoryCount: categories.length,
  };
}

/**
 * Generate Summary Report
 * Provides overview of budget execution, cash flow, and trends
 */
export async function generateSummaryReport(
  period: ReportPeriod,
  year: number,
  quarter?: number
): Promise<SummaryReport> {
  validateDateRange(period.startDate, period.endDate);

  // Get budget execution data
  const budgetReport = await generateBudgetExecutionReport(year, quarter);

  // Get income/expense data
  const incomeExpenseReport = await generateIncomeExpenseReport(period);

  // Get top expense categories
  const topExpenses = await prisma.expense.groupBy({
    by: ["categoryId"],
    where: {
      status: "PAID",
      createdAt: {
        gte: period.startDate,
        lte: period.endDate,
      },
    },
    _sum: {
      amount: true,
    },
    orderBy: {
      _sum: {
        amount: "desc",
      },
    },
    take: 5,
  });

  const categoryIds = topExpenses.map((e) => e.categoryId);
  const categoryDetails = await prisma.budgetCategory.findMany({
    where: {
      id: {
        in: categoryIds,
      },
    },
  });

  const categoryMap = new Map(categoryDetails.map((c) => [c.id, c]));
  const totalExpenseAmount = new Prisma.Decimal(incomeExpenseReport.totalExpense);

  const topExpenseCategories = topExpenses.map((e) => {
    const category = categoryMap.get(e.categoryId);
    const amount = e._sum.amount || new Prisma.Decimal(0);

    return {
      categoryName: category?.name || "Unknown",
      amount: formatDecimal(amount),
      percentage: calculatePercentage(Number(amount), Number(totalExpenseAmount)),
    };
  });

  return {
    period,
    budgetExecution: {
      totalBudget: budgetReport.totalBudget,
      totalExecuted: budgetReport.totalExecuted,
      executionRate: budgetReport.overallRate,
      categoriesOverBudget: budgetReport.categories.filter((c) => c.isOverBudget)
        .length,
    },
    cashFlow: {
      income: incomeExpenseReport.totalIncome,
      expense: incomeExpenseReport.totalExpense,
      net: incomeExpenseReport.netAmount,
    },
    topCategories: {
      expenses: topExpenseCategories,
      income: [], // No category breakdown for income yet
    },
    trends: {
      monthlyExpenses: incomeExpenseReport.byMonth.map((m) => ({
        month: m.month,
        amount: m.expense,
      })),
    },
  };
}

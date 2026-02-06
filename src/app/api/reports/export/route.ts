import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { hasPermission, PERMISSIONS } from "@/lib/permissions";
import {
  generateBudgetExecutionReport,
  generateIncomeExpenseReport,
  generateCategoryReport,
  generateSummaryReport,
  ReportPeriod,
} from "@/lib/report-generator";

/**
 * GET /api/reports/export
 * Export report data in various formats
 *
 * Query params:
 * - type: string (required) - Report type ("budget-execution", "income-expense", "by-category", "summary")
 * - format: string (required) - Export format ("json" or "csv")
 * - Additional params depend on report type (same as individual report endpoints)
 */
export async function GET(request: NextRequest) {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json({ error: "인증이 필요합니다" }, { status: 401 });
    }

    // Check export permission
    if (!hasPermission(session.user.role, PERMISSIONS.REPORT_EXPORT)) {
      return NextResponse.json({ error: "권한이 없습니다" }, { status: 403 });
    }

    const { searchParams } = new URL(request.url);
    const reportType = searchParams.get("type");
    const format = searchParams.get("format");

    // Validate required parameters
    if (!reportType) {
      return NextResponse.json(
        { error: "type 파라미터가 필요합니다" },
        { status: 400 }
      );
    }

    if (!format) {
      return NextResponse.json(
        { error: "format 파라미터가 필요합니다" },
        { status: 400 }
      );
    }

    // Validate format
    if (!["json", "csv"].includes(format)) {
      return NextResponse.json(
        { error: "format은 json 또는 csv여야 합니다" },
        { status: 400 }
      );
    }

    // Generate report based on type
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    let reportData: any;
    let filename: string;

    if (reportType === "budget-execution") {
      const yearParam = searchParams.get("year");
      const quarterParam = searchParams.get("quarter");

      if (!yearParam) {
        return NextResponse.json(
          { error: "year 파라미터가 필요합니다" },
          { status: 400 }
        );
      }

      const year = parseInt(yearParam, 10);
      const quarter = quarterParam ? parseInt(quarterParam, 10) : undefined;

      reportData = await generateBudgetExecutionReport(year, quarter);
      filename = `budget-execution-${year}${quarter ? `-Q${quarter}` : ""}.${format}`;
    } else if (reportType === "income-expense") {
      const startDateParam = searchParams.get("startDate");
      const endDateParam = searchParams.get("endDate");

      if (!startDateParam || !endDateParam) {
        return NextResponse.json(
          { error: "startDate와 endDate 파라미터가 필요합니다" },
          { status: 400 }
        );
      }

      const startDate = new Date(startDateParam);
      const endDate = new Date(endDateParam);

      startDate.setHours(0, 0, 0, 0);
      endDate.setHours(23, 59, 59, 999);

      const period: ReportPeriod = { startDate, endDate };
      reportData = await generateIncomeExpenseReport(period);
      filename = `income-expense-${startDateParam}-${endDateParam}.${format}`;
    } else if (reportType === "by-category") {
      const startDateParam = searchParams.get("startDate");
      const endDateParam = searchParams.get("endDate");
      const typeParam = searchParams.get("categoryType");

      if (!startDateParam || !endDateParam || !typeParam) {
        return NextResponse.json(
          { error: "startDate, endDate, categoryType 파라미터가 필요합니다" },
          { status: 400 }
        );
      }

      if (typeParam !== "INCOME" && typeParam !== "EXPENSE") {
        return NextResponse.json(
          { error: "categoryType은 INCOME 또는 EXPENSE여야 합니다" },
          { status: 400 }
        );
      }

      const startDate = new Date(startDateParam);
      const endDate = new Date(endDateParam);

      startDate.setHours(0, 0, 0, 0);
      endDate.setHours(23, 59, 59, 999);

      const period: ReportPeriod = { startDate, endDate };
      reportData = await generateCategoryReport(period, typeParam);
      filename = `category-${typeParam.toLowerCase()}-${startDateParam}-${endDateParam}.${format}`;
    } else if (reportType === "summary") {
      const periodType = searchParams.get("period");
      const yearParam = searchParams.get("year");
      const monthParam = searchParams.get("month");
      const quarterParam = searchParams.get("quarter");

      if (!periodType || !yearParam) {
        return NextResponse.json(
          { error: "period와 year 파라미터가 필요합니다" },
          { status: 400 }
        );
      }

      const year = parseInt(yearParam, 10);
      let reportPeriod: ReportPeriod;
      let quarter: number | undefined;

      if (periodType === "month") {
        if (!monthParam) {
          return NextResponse.json(
            { error: "월별 보고서는 month 파라미터가 필요합니다" },
            { status: 400 }
          );
        }

        const month = parseInt(monthParam, 10);
        reportPeriod = {
          startDate: new Date(year, month - 1, 1, 0, 0, 0, 0),
          endDate: new Date(year, month, 0, 23, 59, 59, 999),
        };
        filename = `summary-${year}-${String(month).padStart(2, "0")}.${format}`;
      } else if (periodType === "quarter") {
        if (!quarterParam) {
          return NextResponse.json(
            { error: "분기별 보고서는 quarter 파라미터가 필요합니다" },
            { status: 400 }
          );
        }

        quarter = parseInt(quarterParam, 10);
        const startMonth = (quarter - 1) * 3;
        const endMonth = quarter * 3;

        reportPeriod = {
          startDate: new Date(year, startMonth, 1, 0, 0, 0, 0),
          endDate: new Date(year, endMonth, 0, 23, 59, 59, 999),
        };
        filename = `summary-${year}-Q${quarter}.${format}`;
      } else {
        // year
        reportPeriod = {
          startDate: new Date(year, 0, 1, 0, 0, 0, 0),
          endDate: new Date(year, 11, 31, 23, 59, 59, 999),
        };
        filename = `summary-${year}.${format}`;
      }

      reportData = await generateSummaryReport(reportPeriod, year, quarter);
    } else {
      return NextResponse.json(
        { error: "유효하지 않은 보고서 타입입니다" },
        { status: 400 }
      );
    }

    // Export data based on format
    if (format === "json") {
      return NextResponse.json(reportData, {
        headers: {
          "Content-Disposition": `attachment; filename="${filename}"`,
          "Content-Type": "application/json",
        },
      });
    } else {
      // CSV format
      const csv = convertToCSV(reportData, reportType);

      return new NextResponse(csv, {
        headers: {
          "Content-Disposition": `attachment; filename="${filename}"`,
          "Content-Type": "text/csv; charset=utf-8",
        },
      });
    }
  } catch (error) {
    console.error("GET /api/reports/export error:", error);

    if (error instanceof Error) {
      return NextResponse.json(
        { error: error.message },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { error: "보고서 내보내기 중 오류가 발생했습니다" },
      { status: 500 }
    );
  }
}

/**
 * Convert report data to CSV format
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function convertToCSV(data: any, reportType: string): string {
  const BOM = "\uFEFF"; // UTF-8 BOM for Excel compatibility

  if (reportType === "budget-execution") {
    const headers = [
      "카테고리 ID",
      "카테고리명",
      "카테고리 코드",
      "예산액",
      "집행액",
      "집행률(%)",
      "잔액",
      "예산초과",
    ];

    const categories = data.categories as Array<{
      categoryId: string;
      categoryName: string;
      categoryCode: string;
      budgetAmount: number;
      executedAmount: number;
      executionRate: number;
      remaining: number;
      isOverBudget: boolean;
    }>;
    const rows = categories.map((c) => [
      c.categoryId,
      c.categoryName,
      c.categoryCode,
      c.budgetAmount,
      c.executedAmount,
      c.executionRate,
      c.remaining,
      c.isOverBudget ? "예" : "아니오",
    ]);

    // Add summary row
    rows.push([
      "",
      "합계",
      "",
      data.totalBudget,
      data.totalExecuted,
      data.overallRate,
      data.totalRemaining,
      "",
    ]);

    return BOM + [headers, ...rows].map((row) => row.join(",")).join("\n");
  } else if (reportType === "income-expense") {
    const headers = ["월", "수입", "지출", "순액"];
    const byMonth = data.byMonth as Array<{ month: string; income: number; expense: number; net: number }>;
    const rows = byMonth.map((m) => [m.month, m.income, m.expense, m.net]);

    // Add summary row
    rows.push(["합계", data.totalIncome, data.totalExpense, data.netAmount]);

    return BOM + [headers, ...rows].map((row) => row.join(",")).join("\n");
  } else if (reportType === "by-category") {
    const headers = [
      "카테고리 ID",
      "카테고리명",
      "카테고리 코드",
      "총액",
      "비율(%)",
      "거래건수",
      "평균금액",
    ];

    const categoriesData = data.categories as Array<{
      categoryId: string;
      categoryName: string;
      categoryCode: string;
      totalAmount: number;
      percentage: number;
      transactionCount: number;
      averageAmount: number;
    }>;
    const rows = categoriesData.map((c) => [
      c.categoryId,
      c.categoryName,
      c.categoryCode,
      c.totalAmount,
      c.percentage,
      c.transactionCount,
      c.averageAmount,
    ]);

    // Add summary row
    rows.push(["", "합계", "", data.totalAmount, "100", "", ""]);

    return BOM + [headers, ...rows].map((row) => row.join(",")).join("\n");
  } else if (reportType === "summary") {
    // For summary reports, export multiple sections
    const sections: string[] = [];

    // Budget execution section
    sections.push("=== 예산 집행 현황 ===");
    sections.push(
      ["항목", "금액"].join(",")
    );
    sections.push(
      ["총예산", data.budgetExecution.totalBudget].join(",")
    );
    sections.push(
      ["집행액", data.budgetExecution.totalExecuted].join(",")
    );
    sections.push(
      ["집행률(%)", data.budgetExecution.executionRate].join(",")
    );
    sections.push("");

    // Cash flow section
    sections.push("=== 현금 흐름 ===");
    sections.push(["항목", "금액"].join(","));
    sections.push(["수입", data.cashFlow.income].join(","));
    sections.push(["지출", data.cashFlow.expense].join(","));
    sections.push(["순액", data.cashFlow.net].join(","));
    sections.push("");

    // Top expense categories
    sections.push("=== 주요 지출 카테고리 ===");
    sections.push(["카테고리", "금액", "비율(%)"].join(","));
    const topCategories = (data.topCategories as { expenses: Array<{ categoryName: string; amount: number; percentage: number }> }).expenses;
    topCategories.forEach((e) => {
      sections.push([e.categoryName, e.amount, e.percentage].join(","));
    });

    return BOM + sections.join("\n");
  }

  return BOM + "No data available";
}

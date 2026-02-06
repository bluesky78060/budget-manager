import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { hasPermission, PERMISSIONS } from "@/lib/permissions";
import { generateIncomeExpenseReport, ReportPeriod } from "@/lib/report-generator";

/**
 * GET /api/reports/income-expense
 * Generate income/expense report for a date range
 *
 * Query params:
 * - startDate: string (required) - Start date (ISO format YYYY-MM-DD)
 * - endDate: string (required) - End date (ISO format YYYY-MM-DD)
 */
export async function GET(request: NextRequest) {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json({ error: "인증이 필요합니다" }, { status: 401 });
    }

    // Check report view permission
    if (!hasPermission(session.user.role, PERMISSIONS.REPORT_VIEW)) {
      return NextResponse.json({ error: "권한이 없습니다" }, { status: 403 });
    }

    const { searchParams } = new URL(request.url);
    const startDateParam = searchParams.get("startDate");
    const endDateParam = searchParams.get("endDate");

    // Validate required parameters
    if (!startDateParam || !endDateParam) {
      return NextResponse.json(
        { error: "startDate와 endDate 파라미터가 필요합니다" },
        { status: 400 }
      );
    }

    // Parse and validate dates
    const startDate = new Date(startDateParam);
    const endDate = new Date(endDateParam);

    if (isNaN(startDate.getTime())) {
      return NextResponse.json(
        { error: "유효하지 않은 시작일입니다 (YYYY-MM-DD 형식)" },
        { status: 400 }
      );
    }

    if (isNaN(endDate.getTime())) {
      return NextResponse.json(
        { error: "유효하지 않은 종료일입니다 (YYYY-MM-DD 형식)" },
        { status: 400 }
      );
    }

    // Set time to include full day
    startDate.setHours(0, 0, 0, 0);
    endDate.setHours(23, 59, 59, 999);

    const period: ReportPeriod = { startDate, endDate };

    // Generate report
    const report = await generateIncomeExpenseReport(period);

    return NextResponse.json({
      success: true,
      data: report,
    });
  } catch (error) {
    console.error("GET /api/reports/income-expense error:", error);

    if (error instanceof Error) {
      return NextResponse.json(
        { error: error.message },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { error: "수입/지출 보고서 생성 중 오류가 발생했습니다" },
      { status: 500 }
    );
  }
}

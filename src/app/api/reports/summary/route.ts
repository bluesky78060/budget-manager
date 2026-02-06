import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { hasPermission, PERMISSIONS } from "@/lib/permissions";
import { generateSummaryReport, ReportPeriod } from "@/lib/report-generator";

/**
 * GET /api/reports/summary
 * Generate comprehensive summary report for dashboard
 *
 * Query params:
 * - period: string (required) - Period type ("month", "quarter", or "year")
 * - year: number (required) - Fiscal year
 * - month: number (optional) - Month (1-12) for monthly reports
 * - quarter: number (optional) - Quarter (1-4) for quarterly reports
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
    const periodType = searchParams.get("period");
    const yearParam = searchParams.get("year");
    const monthParam = searchParams.get("month");
    const quarterParam = searchParams.get("quarter");

    // Validate required parameters
    if (!periodType || !yearParam) {
      return NextResponse.json(
        { error: "period와 year 파라미터가 필요합니다" },
        { status: 400 }
      );
    }

    // Validate period type
    if (!["month", "quarter", "year"].includes(periodType)) {
      return NextResponse.json(
        { error: "period는 month, quarter, year 중 하나여야 합니다" },
        { status: 400 }
      );
    }

    // Validate year
    const year = parseInt(yearParam, 10);
    if (isNaN(year) || year < 2000 || year > 2100) {
      return NextResponse.json(
        { error: "유효하지 않은 연도입니다 (2000-2100)" },
        { status: 400 }
      );
    }

    // Determine date range based on period type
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
      if (isNaN(month) || month < 1 || month > 12) {
        return NextResponse.json(
          { error: "유효하지 않은 월입니다 (1-12)" },
          { status: 400 }
        );
      }

      reportPeriod = {
        startDate: new Date(year, month - 1, 1, 0, 0, 0, 0),
        endDate: new Date(year, month, 0, 23, 59, 59, 999),
      };
    } else if (periodType === "quarter") {
      if (!quarterParam) {
        return NextResponse.json(
          { error: "분기별 보고서는 quarter 파라미터가 필요합니다" },
          { status: 400 }
        );
      }

      quarter = parseInt(quarterParam, 10);
      if (isNaN(quarter) || quarter < 1 || quarter > 4) {
        return NextResponse.json(
          { error: "유효하지 않은 분기입니다 (1-4)" },
          { status: 400 }
        );
      }

      const startMonth = (quarter - 1) * 3;
      const endMonth = quarter * 3;

      reportPeriod = {
        startDate: new Date(year, startMonth, 1, 0, 0, 0, 0),
        endDate: new Date(year, endMonth, 0, 23, 59, 59, 999),
      };
    } else {
      // year
      reportPeriod = {
        startDate: new Date(year, 0, 1, 0, 0, 0, 0),
        endDate: new Date(year, 11, 31, 23, 59, 59, 999),
      };
    }

    // Generate report
    const report = await generateSummaryReport(reportPeriod, year, quarter);

    return NextResponse.json({
      success: true,
      data: report,
      meta: {
        periodType,
        year,
        month: periodType === "month" ? parseInt(monthParam!, 10) : undefined,
        quarter: periodType === "quarter" ? quarter : undefined,
      },
    });
  } catch (error) {
    console.error("GET /api/reports/summary error:", error);

    if (error instanceof Error) {
      return NextResponse.json(
        { error: error.message },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { error: "요약 보고서 생성 중 오류가 발생했습니다" },
      { status: 500 }
    );
  }
}

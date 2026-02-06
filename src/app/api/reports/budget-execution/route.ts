import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { hasPermission, PERMISSIONS } from "@/lib/permissions";
import { generateBudgetExecutionReport } from "@/lib/report-generator";

/**
 * GET /api/reports/budget-execution
 * Generate budget execution report (budget vs actual expenses)
 *
 * Query params:
 * - year: number (required) - Fiscal year
 * - quarter: number (optional) - Quarter (1-4), if omitted returns yearly report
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
    const yearParam = searchParams.get("year");
    const quarterParam = searchParams.get("quarter");

    // Validate year parameter
    if (!yearParam) {
      return NextResponse.json(
        { error: "year 파라미터가 필요합니다" },
        { status: 400 }
      );
    }

    const year = parseInt(yearParam, 10);
    if (isNaN(year) || year < 2000 || year > 2100) {
      return NextResponse.json(
        { error: "유효하지 않은 연도입니다 (2000-2100)" },
        { status: 400 }
      );
    }

    // Validate quarter parameter if provided
    let quarter: number | undefined;
    if (quarterParam) {
      quarter = parseInt(quarterParam, 10);
      if (isNaN(quarter) || quarter < 1 || quarter > 4) {
        return NextResponse.json(
          { error: "유효하지 않은 분기입니다 (1-4)" },
          { status: 400 }
        );
      }
    }

    // Generate report
    const report = await generateBudgetExecutionReport(year, quarter);

    return NextResponse.json({
      success: true,
      data: report,
    });
  } catch (error) {
    console.error("GET /api/reports/budget-execution error:", error);

    if (error instanceof Error) {
      return NextResponse.json(
        { error: error.message },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { error: "예산 실행 보고서 생성 중 오류가 발생했습니다" },
      { status: 500 }
    );
  }
}

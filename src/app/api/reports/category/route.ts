import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/auth';
import { hasPermission, PERMISSIONS } from '@/lib/permissions';
import { generateCategoryReport, ReportPeriod } from '@/lib/report-generator';

/**
 * GET /api/reports/category
 * Generate category breakdown report for expenses
 *
 * Query params:
 * - startDate: string (required) - Start date (ISO format)
 * - endDate: string (required) - End date (ISO format)
 * - type: string (optional) - "INCOME" or "EXPENSE" (default: EXPENSE)
 */
export async function GET(request: NextRequest) {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json({ error: '인증이 필요합니다' }, { status: 401 });
    }

    if (!hasPermission(session.user.role, PERMISSIONS.REPORT_VIEW)) {
      return NextResponse.json({ error: '권한이 없습니다' }, { status: 403 });
    }

    const { searchParams } = new URL(request.url);
    const startDateParam = searchParams.get('startDate');
    const endDateParam = searchParams.get('endDate');
    const typeParam = searchParams.get('type') || 'EXPENSE';

    if (!startDateParam || !endDateParam) {
      return NextResponse.json(
        { error: 'startDate와 endDate 파라미터가 필요합니다' },
        { status: 400 }
      );
    }

    // Validate type
    if (typeParam !== 'INCOME' && typeParam !== 'EXPENSE') {
      return NextResponse.json(
        { error: 'type은 INCOME 또는 EXPENSE여야 합니다' },
        { status: 400 }
      );
    }

    const startDate = new Date(startDateParam);
    const endDate = new Date(endDateParam);

    if (isNaN(startDate.getTime()) || isNaN(endDate.getTime())) {
      return NextResponse.json(
        { error: '유효하지 않은 날짜입니다' },
        { status: 400 }
      );
    }

    startDate.setHours(0, 0, 0, 0);
    endDate.setHours(23, 59, 59, 999);

    const period: ReportPeriod = { startDate, endDate };
    const type = typeParam as 'INCOME' | 'EXPENSE';

    const report = await generateCategoryReport(period, type);

    // Transform data for frontend consumption
    const data = report.categories.map((cat, index) => ({
      categoryId: cat.categoryId,
      categoryName: cat.categoryName,
      amount: parseFloat(cat.totalAmount),
      percentage: cat.percentage,
      color: getChartColor(index),
    }));

    return NextResponse.json({
      success: true,
      data,
    });
  } catch (error) {
    console.error('GET /api/reports/category error:', error);

    if (error instanceof Error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    return NextResponse.json(
      { error: '카테고리 보고서 생성 중 오류가 발생했습니다' },
      { status: 500 }
    );
  }
}

// Helper function to get consistent chart colors
function getChartColor(index: number): string {
  const colors = [
    'hsl(var(--chart-1))',
    'hsl(var(--chart-2))',
    'hsl(var(--chart-3))',
    'hsl(var(--chart-4))',
    'hsl(var(--chart-5))',
    '#8B5CF6',
    '#EC4899',
    '#F59E0B',
    '#10B981',
    '#3B82F6',
  ];
  return colors[index % colors.length];
}

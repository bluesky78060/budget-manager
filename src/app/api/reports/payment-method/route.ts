import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/auth';
import { hasPermission, PERMISSIONS } from '@/lib/permissions';
import { prisma } from '@/lib/db';
import type { PaymentMethod } from '@/types';

/**
 * GET /api/reports/payment-method
 * Generate payment method breakdown report
 *
 * Query params:
 * - startDate: string (required) - Start date (ISO format)
 * - endDate: string (required) - End date (ISO format)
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

    if (!startDateParam || !endDateParam) {
      return NextResponse.json(
        { error: 'startDate와 endDate 파라미터가 필요합니다' },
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

    // Get expense transactions grouped by payment method
    const transactions = await prisma.transaction.groupBy({
      by: ['paymentMethod'],
      where: {
        type: 'EXPENSE',
        date: {
          gte: startDate,
          lte: endDate,
        },
      },
      _sum: {
        amount: true,
      },
      _count: true,
    });

    const totalAmount = transactions.reduce(
      (sum, t) => sum + Number(t._sum.amount || 0),
      0
    );

    const data = transactions.map((t) => {
      const amount = Number(t._sum.amount || 0);
      return {
        method: t.paymentMethod as PaymentMethod,
        amount,
        percentage: totalAmount > 0 ? (amount / totalAmount) * 100 : 0,
        count: t._count,
      };
    });

    return NextResponse.json({
      success: true,
      data,
    });
  } catch (error) {
    console.error('GET /api/reports/payment-method error:', error);

    if (error instanceof Error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    return NextResponse.json(
      { error: '결제 방법 보고서 생성 중 오류가 발생했습니다' },
      { status: 500 }
    );
  }
}

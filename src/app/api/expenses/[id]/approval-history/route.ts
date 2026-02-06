import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/auth';
import { prisma } from '@/lib/db';

type RouteContext = {
  params: Promise<{
    id: string;
  }>;
};

/**
 * GET /api/expenses/[id]/approval-history
 * Get approval history for an expense
 */
export async function GET(request: NextRequest, context: RouteContext) {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json({ error: '인증이 필요합니다' }, { status: 401 });
    }

    const { id } = await context.params;

    // Get expense to verify it exists
    const expense = await prisma.expense.findUnique({
      where: { id },
    });

    if (!expense) {
      return NextResponse.json(
        { error: '지출을 찾을 수 없습니다' },
        { status: 404 }
      );
    }

    // Get approval history
    const approvals = await prisma.approval.findMany({
      where: { expenseId: id },
      include: {
        approver: {
          select: {
            id: true,
            name: true,
            email: true,
            role: true,
          },
        },
      },
      orderBy: { step: 'asc' },
    });

    return NextResponse.json({
      data: approvals,
      count: approvals.length,
    });
  } catch (error) {
    console.error('GET /api/expenses/[id]/approval-history error:', error);
    return NextResponse.json(
      { error: '승인 이력을 불러오는데 실패했습니다' },
      { status: 500 }
    );
  }
}

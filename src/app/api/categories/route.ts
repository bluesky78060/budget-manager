import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/db";
import { hasPermission, PERMISSIONS } from "@/lib/permissions";

/**
 * GET /api/categories
 * Get all budget categories
 */
export async function GET(request: NextRequest) {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json({ error: "인증이 필요합니다" }, { status: 401 });
    }

    const categories = await prisma.budgetCategory.findMany({
      include: {
        parent: {
          select: {
            id: true,
            name: true,
            code: true,
          },
        },
        children: {
          select: {
            id: true,
            name: true,
            code: true,
          },
        },
        _count: {
          select: {
            budgets: true,
            expenses: true,
          },
        },
      },
      orderBy: [{ parentId: "asc" }, { code: "asc" }],
    });

    return NextResponse.json({
      message: `카테고리 ${categories.length}개 조회됨`,
      data: categories,
    });
  } catch (error) {
    console.error("GET /api/categories error:", error);
    return NextResponse.json(
      { error: "카테고리 목록 조회 중 오류가 발생했습니다" },
      { status: 500 }
    );
  }
}

/**
 * POST /api/categories
 * Create a new budget category
 */
export async function POST(request: NextRequest) {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json({ error: "인증이 필요합니다" }, { status: 401 });
    }

    // Only ADMIN can create categories
    if (!hasPermission(session.user.role, PERMISSIONS.SETTINGS_MANAGE)) {
      return NextResponse.json(
        { error: "카테고리 생성 권한이 없습니다" },
        { status: 403 }
      );
    }

    const body = await request.json();
    const { name, code, parentId } = body;

    // Validate required fields
    if (!name || !code) {
      return NextResponse.json(
        { error: "이름과 코드는 필수입니다" },
        { status: 400 }
      );
    }

    // Check if code already exists
    const existingCategory = await prisma.budgetCategory.findUnique({
      where: { code },
    });

    if (existingCategory) {
      return NextResponse.json(
        { error: "이미 사용 중인 코드입니다" },
        { status: 400 }
      );
    }

    // Validate parent exists if provided
    if (parentId) {
      const parentCategory = await prisma.budgetCategory.findUnique({
        where: { id: parentId },
      });

      if (!parentCategory) {
        return NextResponse.json(
          { error: "상위 카테고리를 찾을 수 없습니다" },
          { status: 400 }
        );
      }
    }

    const category = await prisma.budgetCategory.create({
      data: {
        name,
        code,
        parentId: parentId || null,
      },
      include: {
        parent: {
          select: {
            id: true,
            name: true,
            code: true,
          },
        },
      },
    });

    return NextResponse.json(
      {
        message: "카테고리가 생성되었습니다",
        data: category,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/categories error:", error);
    return NextResponse.json(
      { error: "카테고리 생성 중 오류가 발생했습니다" },
      { status: 500 }
    );
  }
}

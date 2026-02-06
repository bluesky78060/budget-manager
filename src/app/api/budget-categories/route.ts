import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/db";
import { hasPermission, PERMISSIONS } from "@/lib/permissions";
import {
  budgetCategoryCreateSchema,
  type BudgetCategoryCreateInput,
} from "@/lib/validations/budget";

/**
 * GET /api/budget-categories
 * List all budget categories with hierarchy
 */
export async function GET(request: NextRequest) {
  try {
    // Check authentication
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "인증이 필요합니다" }, { status: 401 });
    }

    // Check permissions
    if (!hasPermission(session.user.role, PERMISSIONS.BUDGET_VIEW)) {
      return NextResponse.json(
        { error: "예산 조회 권한이 없습니다" },
        { status: 403 }
      );
    }

    // Get all categories with their children
    const categories = await prisma.budgetCategory.findMany({
      include: {
        children: {
          include: {
            children: true, // Include grandchildren
          },
        },
        parent: true,
      },
      orderBy: [{ code: "asc" }],
    });

    // Build hierarchy - return root categories with nested children
    const rootCategories = categories.filter((cat) => cat.parentId === null);

    return NextResponse.json({
      categories: rootCategories,
      total: categories.length,
    });
  } catch (error) {
    console.error("Budget categories GET error:", error);
    return NextResponse.json(
      { error: "카테고리 목록을 가져오는 중 오류가 발생했습니다" },
      { status: 500 }
    );
  }
}

/**
 * POST /api/budget-categories
 * Create a new budget category
 */
export async function POST(request: NextRequest) {
  try {
    // Check authentication
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "인증이 필요합니다" }, { status: 401 });
    }

    // Check permissions
    if (!hasPermission(session.user.role, PERMISSIONS.BUDGET_CREATE)) {
      return NextResponse.json(
        { error: "예산 카테고리 생성 권한이 없습니다" },
        { status: 403 }
      );
    }

    const body = await request.json();

    // Validate request body
    const validationResult = budgetCategoryCreateSchema.safeParse(body);

    if (!validationResult.success) {
      const firstError = validationResult.error.issues[0];
      return NextResponse.json({ error: firstError.message }, { status: 400 });
    }

    const { name, code, parentId } = validationResult.data;

    // Check if code already exists
    const existingCategory = await prisma.budgetCategory.findUnique({
      where: { code },
    });

    if (existingCategory) {
      return NextResponse.json(
        { error: "이미 사용 중인 카테고리 코드입니다" },
        { status: 409 }
      );
    }

    // If parentId is provided, verify parent exists
    if (parentId) {
      const parentCategory = await prisma.budgetCategory.findUnique({
        where: { id: parentId },
      });

      if (!parentCategory) {
        return NextResponse.json(
          { error: "상위 카테고리를 찾을 수 없습니다" },
          { status: 404 }
        );
      }
    }

    // Create category
    const category = await prisma.budgetCategory.create({
      data: {
        name,
        code,
        parentId: parentId || null,
      },
      include: {
        parent: true,
        children: true,
      },
    });

    return NextResponse.json(
      {
        message: "카테고리가 생성되었습니다",
        category,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Budget category POST error:", error);
    return NextResponse.json(
      { error: "카테고리 생성 중 오류가 발생했습니다" },
      { status: 500 }
    );
  }
}

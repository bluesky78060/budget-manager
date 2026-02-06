import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/db";
import { hasPermission, PERMISSIONS } from "@/lib/permissions";
import {
  budgetCategoryUpdateSchema,
  type BudgetCategoryUpdateInput,
} from "@/lib/validations/budget";

type RouteContext = {
  params: Promise<{ id: string }>;
};

/**
 * GET /api/budget-categories/[id]
 * Get a single budget category with children
 */
export async function GET(request: NextRequest, context: RouteContext) {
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

    const { id } = await context.params;

    // Get category with children and parent
    const category = await prisma.budgetCategory.findUnique({
      where: { id },
      include: {
        parent: true,
        children: {
          include: {
            children: true, // Include grandchildren
          },
        },
        budgets: {
          orderBy: [{ year: "desc" }, { quarter: "desc" }],
          take: 10, // Limit to recent budgets
        },
        expenses: {
          orderBy: { createdAt: "desc" },
          take: 10, // Limit to recent expenses
        },
      },
    });

    if (!category) {
      return NextResponse.json(
        { error: "카테고리를 찾을 수 없습니다" },
        { status: 404 }
      );
    }

    return NextResponse.json({ category });
  } catch (error) {
    console.error("Budget category GET error:", error);
    return NextResponse.json(
      { error: "카테고리 조회 중 오류가 발생했습니다" },
      { status: 500 }
    );
  }
}

/**
 * PATCH /api/budget-categories/[id]
 * Update a budget category
 */
export async function PATCH(request: NextRequest, context: RouteContext) {
  try {
    // Check authentication
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "인증이 필요합니다" }, { status: 401 });
    }

    // Check permissions
    if (!hasPermission(session.user.role, PERMISSIONS.BUDGET_EDIT)) {
      return NextResponse.json(
        { error: "예산 카테고리 수정 권한이 없습니다" },
        { status: 403 }
      );
    }

    const { id } = await context.params;
    const body = await request.json();

    // Validate request body
    const validationResult = budgetCategoryUpdateSchema.safeParse(body);

    if (!validationResult.success) {
      const firstError = validationResult.error.issues[0];
      return NextResponse.json({ error: firstError.message }, { status: 400 });
    }

    const { name, code, parentId } = validationResult.data;

    // Check if category exists
    const existingCategory = await prisma.budgetCategory.findUnique({
      where: { id },
    });

    if (!existingCategory) {
      return NextResponse.json(
        { error: "카테고리를 찾을 수 없습니다" },
        { status: 404 }
      );
    }

    // If code is being updated, check for conflicts
    if (code && code !== existingCategory.code) {
      const codeConflict = await prisma.budgetCategory.findUnique({
        where: { code },
      });

      if (codeConflict) {
        return NextResponse.json(
          { error: "이미 사용 중인 카테고리 코드입니다" },
          { status: 409 }
        );
      }
    }

    // If parentId is being updated, verify parent exists and prevent circular references
    if (parentId !== undefined) {
      if (parentId === id) {
        return NextResponse.json(
          { error: "자기 자신을 상위 카테고리로 설정할 수 없습니다" },
          { status: 400 }
        );
      }

      if (parentId) {
        const parentCategory = await prisma.budgetCategory.findUnique({
          where: { id: parentId },
          include: {
            parent: true,
          },
        });

        if (!parentCategory) {
          return NextResponse.json(
            { error: "상위 카테고리를 찾을 수 없습니다" },
            { status: 404 }
          );
        }

        // Check for circular reference (parent's parent is current category)
        if (parentCategory.parentId === id) {
          return NextResponse.json(
            { error: "순환 참조가 발생합니다" },
            { status: 400 }
          );
        }
      }
    }

    // Update category
    const updateData: { name?: string; code?: string; parentId?: string | null } = {};
    if (name !== undefined) updateData.name = name;
    if (code !== undefined) updateData.code = code;
    if (parentId !== undefined) updateData.parentId = parentId || null;

    const category = await prisma.budgetCategory.update({
      where: { id },
      data: updateData,
      include: {
        parent: true,
        children: true,
      },
    });

    return NextResponse.json({
      message: "카테고리가 수정되었습니다",
      category,
    });
  } catch (error) {
    console.error("Budget category PATCH error:", error);
    return NextResponse.json(
      { error: "카테고리 수정 중 오류가 발생했습니다" },
      { status: 500 }
    );
  }
}

/**
 * DELETE /api/budget-categories/[id]
 * Delete a budget category (check for dependencies first)
 */
export async function DELETE(request: NextRequest, context: RouteContext) {
  try {
    // Check authentication
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "인증이 필요합니다" }, { status: 401 });
    }

    // Check permissions
    if (!hasPermission(session.user.role, PERMISSIONS.BUDGET_DELETE)) {
      return NextResponse.json(
        { error: "예산 카테고리 삭제 권한이 없습니다" },
        { status: 403 }
      );
    }

    const { id } = await context.params;

    // Check if category exists
    const category = await prisma.budgetCategory.findUnique({
      where: { id },
      include: {
        children: true,
        budgets: true,
        expenses: true,
      },
    });

    if (!category) {
      return NextResponse.json(
        { error: "카테고리를 찾을 수 없습니다" },
        { status: 404 }
      );
    }

    // Check for child categories
    if (category.children.length > 0) {
      return NextResponse.json(
        {
          error: `이 카테고리에 ${category.children.length}개의 하위 카테고리가 있어 삭제할 수 없습니다`,
        },
        { status: 409 }
      );
    }

    // Check for associated budgets
    if (category.budgets.length > 0) {
      return NextResponse.json(
        {
          error: `이 카테고리에 ${category.budgets.length}개의 예산이 연결되어 있어 삭제할 수 없습니다`,
        },
        { status: 409 }
      );
    }

    // Check for associated expenses
    if (category.expenses.length > 0) {
      return NextResponse.json(
        {
          error: `이 카테고리에 ${category.expenses.length}개의 지출이 연결되어 있어 삭제할 수 없습니다`,
        },
        { status: 409 }
      );
    }

    // Delete category
    await prisma.budgetCategory.delete({
      where: { id },
    });

    return NextResponse.json({
      message: "카테고리가 삭제되었습니다",
    });
  } catch (error) {
    console.error("Budget category DELETE error:", error);
    return NextResponse.json(
      { error: "카테고리 삭제 중 오류가 발생했습니다" },
      { status: 500 }
    );
  }
}

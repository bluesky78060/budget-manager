import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/db";
import { hasPermission, PERMISSIONS } from "@/lib/permissions";

interface RouteParams {
  params: Promise<{ id: string }>;
}

/**
 * GET /api/categories/[id]
 * Get a specific category
 */
export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json({ error: "인증이 필요합니다" }, { status: 401 });
    }

    const { id } = await params;

    const category = await prisma.budgetCategory.findUnique({
      where: { id },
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
    });

    if (!category) {
      return NextResponse.json(
        { error: "카테고리를 찾을 수 없습니다" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      message: "카테고리 조회 성공",
      data: category,
    });
  } catch (error) {
    console.error("GET /api/categories/[id] error:", error);
    return NextResponse.json(
      { error: "카테고리 조회 중 오류가 발생했습니다" },
      { status: 500 }
    );
  }
}

/**
 * PATCH /api/categories/[id]
 * Update a category
 */
export async function PATCH(request: NextRequest, { params }: RouteParams) {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json({ error: "인증이 필요합니다" }, { status: 401 });
    }

    if (!hasPermission(session.user.role, PERMISSIONS.SETTINGS_MANAGE)) {
      return NextResponse.json(
        { error: "카테고리 수정 권한이 없습니다" },
        { status: 403 }
      );
    }

    const { id } = await params;
    const body = await request.json();
    const { name, code, parentId } = body;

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

    // Check if code is being changed and already exists
    if (code && code !== existingCategory.code) {
      const codeExists = await prisma.budgetCategory.findUnique({
        where: { code },
      });

      if (codeExists) {
        return NextResponse.json(
          { error: "이미 사용 중인 코드입니다" },
          { status: 400 }
        );
      }
    }

    // Validate parent if provided
    if (parentId) {
      // Cannot set self as parent
      if (parentId === id) {
        return NextResponse.json(
          { error: "자기 자신을 상위 카테고리로 설정할 수 없습니다" },
          { status: 400 }
        );
      }

      const parentCategory = await prisma.budgetCategory.findUnique({
        where: { id: parentId },
      });

      if (!parentCategory) {
        return NextResponse.json(
          { error: "상위 카테고리를 찾을 수 없습니다" },
          { status: 400 }
        );
      }

      // Check for circular reference
      if (parentCategory.parentId === id) {
        return NextResponse.json(
          { error: "순환 참조가 발생합니다" },
          { status: 400 }
        );
      }
    }

    const category = await prisma.budgetCategory.update({
      where: { id },
      data: {
        ...(name && { name }),
        ...(code && { code }),
        ...(parentId !== undefined && { parentId: parentId || null }),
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

    return NextResponse.json({
      message: "카테고리가 수정되었습니다",
      data: category,
    });
  } catch (error) {
    console.error("PATCH /api/categories/[id] error:", error);
    return NextResponse.json(
      { error: "카테고리 수정 중 오류가 발생했습니다" },
      { status: 500 }
    );
  }
}

/**
 * DELETE /api/categories/[id]
 * Delete a category
 */
export async function DELETE(request: NextRequest, { params }: RouteParams) {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json({ error: "인증이 필요합니다" }, { status: 401 });
    }

    if (!hasPermission(session.user.role, PERMISSIONS.SETTINGS_MANAGE)) {
      return NextResponse.json(
        { error: "카테고리 삭제 권한이 없습니다" },
        { status: 403 }
      );
    }

    const { id } = await params;

    // Check if category exists
    const category = await prisma.budgetCategory.findUnique({
      where: { id },
      include: {
        _count: {
          select: {
            budgets: true,
            expenses: true,
            children: true,
          },
        },
      },
    });

    if (!category) {
      return NextResponse.json(
        { error: "카테고리를 찾을 수 없습니다" },
        { status: 404 }
      );
    }

    // Check if category has children
    if (category._count.children > 0) {
      return NextResponse.json(
        { error: "하위 카테고리가 있는 경우 삭제할 수 없습니다" },
        { status: 400 }
      );
    }

    // Check if category is in use
    if (category._count.budgets > 0 || category._count.expenses > 0) {
      return NextResponse.json(
        {
          error: `이 카테고리는 예산 ${category._count.budgets}건, 지출 ${category._count.expenses}건에서 사용 중입니다. 먼저 관련 데이터를 삭제하거나 다른 카테고리로 이동하세요.`,
        },
        { status: 400 }
      );
    }

    await prisma.budgetCategory.delete({
      where: { id },
    });

    return NextResponse.json({
      message: "카테고리가 삭제되었습니다",
    });
  } catch (error) {
    console.error("DELETE /api/categories/[id] error:", error);
    return NextResponse.json(
      { error: "카테고리 삭제 중 오류가 발생했습니다" },
      { status: 500 }
    );
  }
}

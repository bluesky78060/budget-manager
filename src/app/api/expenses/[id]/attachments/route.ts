import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/db";
import { uploadFile } from "@/lib/file-upload";
import { ALLOWED_MIME_TYPES, MAX_FILE_SIZE } from "@/lib/validations/attachment";

type RouteContext = {
  params: Promise<{
    id: string;
  }>;
};

/**
 * GET /api/expenses/[id]/attachments
 * Get all attachments for a specific expense
 */
export async function GET(request: NextRequest, context: RouteContext) {
  const params = await context.params;
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json({ error: "인증이 필요합니다" }, { status: 401 });
    }

    const { id: expenseId } = params;

    // Check if expense exists
    const expense = await prisma.expense.findUnique({
      where: { id: expenseId },
      select: {
        id: true,
        requesterId: true,
      },
    });

    if (!expense) {
      return NextResponse.json({ error: "지출을 찾을 수 없습니다" }, { status: 404 });
    }

    // Only requester or admin can view attachments
    if (expense.requesterId !== session.user.id && session.user.role !== "ADMIN") {
      return NextResponse.json({ error: "권한이 없습니다" }, { status: 403 });
    }

    // Get all attachments for this expense
    const attachments = await prisma.attachment.findMany({
      where: {
        expenseId,
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return NextResponse.json({
      data: attachments,
    });
  } catch (error) {
    console.error("GET /api/expenses/[id]/attachments error:", error);
    return NextResponse.json(
      { error: "첨부파일 목록 조회 중 오류가 발생했습니다" },
      { status: 500 }
    );
  }
}

/**
 * POST /api/expenses/[id]/attachments
 * Upload and attach a file to a specific expense
 */
export async function POST(request: NextRequest, context: RouteContext) {
  const params = await context.params;
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json({ error: "인증이 필요합니다" }, { status: 401 });
    }

    const { id: expenseId } = params;

    // Check if expense exists
    const expense = await prisma.expense.findUnique({
      where: { id: expenseId },
      select: {
        id: true,
        requesterId: true,
      },
    });

    if (!expense) {
      return NextResponse.json({ error: "지출을 찾을 수 없습니다" }, { status: 404 });
    }

    // Only requester or admin can upload attachments
    if (expense.requesterId !== session.user.id && session.user.role !== "ADMIN") {
      return NextResponse.json({ error: "권한이 없습니다" }, { status: 403 });
    }

    // Parse FormData
    const formData = await request.formData();
    const file = formData.get("file") as File | null;

    // Validate file presence
    if (!file) {
      return NextResponse.json({ error: "파일이 필요합니다" }, { status: 400 });
    }

    // Validate file size
    if (file.size === 0) {
      return NextResponse.json({ error: "파일이 비어있습니다" }, { status: 400 });
    }

    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json(
        { error: `파일 크기는 ${MAX_FILE_SIZE / (1024 * 1024)}MB 이하여야 합니다` },
        { status: 400 }
      );
    }

    // Validate MIME type
    if (!ALLOWED_MIME_TYPES.includes(file.type as typeof ALLOWED_MIME_TYPES[number])) {
      return NextResponse.json(
        {
          error: "허용되지 않는 파일 형식입니다. 허용 형식: 이미지(JPEG, PNG, GIF), PDF, Excel(XLSX)",
        },
        { status: 400 }
      );
    }

    // Upload file to filesystem
    const { filename, url } = await uploadFile(file);

    // Create attachment record
    const attachment = await prisma.attachment.create({
      data: {
        filename,
        originalName: file.name,
        url,
        mimeType: file.type,
        size: file.size,
        expenseId,
      },
    });

    return NextResponse.json({
      message: "파일이 업로드되었습니다",
      data: attachment,
    });
  } catch (error) {
    console.error("POST /api/expenses/[id]/attachments error:", error);
    return NextResponse.json(
      { error: "파일 업로드 중 오류가 발생했습니다" },
      { status: 500 }
    );
  }
}

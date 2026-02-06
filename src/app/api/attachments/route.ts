import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/db";
import { uploadFile } from "@/lib/file-upload";
import { ALLOWED_MIME_TYPES, MAX_FILE_SIZE } from "@/lib/validations/attachment";

/**
 * POST /api/attachments
 * Upload a file and create an attachment record
 * Supports linking to either an expense or transaction
 */
export async function POST(request: NextRequest) {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json({ error: "인증이 필요합니다" }, { status: 401 });
    }

    // Parse FormData
    const formData = await request.formData();
    const file = formData.get("file") as File | null;
    const expenseId = formData.get("expenseId") as string | null;
    const transactionId = formData.get("transactionId") as string | null;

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

    // Validate that at least one relation is provided
    if (!expenseId && !transactionId) {
      return NextResponse.json(
        { error: "지출(expenseId) 또는 거래(transactionId)와 연결되어야 합니다" },
        { status: 400 }
      );
    }

    // Validate expense exists if expenseId provided
    if (expenseId) {
      const expense = await prisma.expense.findUnique({
        where: { id: expenseId },
        select: { id: true, requesterId: true },
      });

      if (!expense) {
        return NextResponse.json({ error: "지출을 찾을 수 없습니다" }, { status: 404 });
      }

      // Only allow the requester or admin to upload attachments
      if (expense.requesterId !== session.user.id && session.user.role !== "ADMIN") {
        return NextResponse.json({ error: "권한이 없습니다" }, { status: 403 });
      }
    }

    // Validate transaction exists if transactionId provided
    if (transactionId) {
      const transaction = await prisma.transaction.findUnique({
        where: { id: transactionId },
        select: { id: true },
      });

      if (!transaction) {
        return NextResponse.json({ error: "거래를 찾을 수 없습니다" }, { status: 404 });
      }

      // Only ADMIN or ACCOUNTANT can attach to transactions
      if (session.user.role !== "ADMIN" && session.user.role !== "ACCOUNTANT") {
        return NextResponse.json({ error: "권한이 없습니다" }, { status: 403 });
      }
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
        expenseId: expenseId || undefined,
        transactionId: transactionId || undefined,
      },
    });

    return NextResponse.json({
      message: "파일이 업로드되었습니다",
      data: attachment,
    });
  } catch (error) {
    console.error("POST /api/attachments error:", error);
    return NextResponse.json(
      { error: "파일 업로드 중 오류가 발생했습니다" },
      { status: 500 }
    );
  }
}

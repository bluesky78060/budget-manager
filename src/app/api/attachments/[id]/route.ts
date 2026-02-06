import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/db";
import { deleteFile, fileExists } from "@/lib/file-upload";
import { promises as fs } from "fs";
import path from "path";

type RouteContext = {
  params: Promise<{
    id: string;
  }>;
};

/**
 * GET /api/attachments/[id]
 * Download or stream an attachment file
 */
export async function GET(request: NextRequest, context: RouteContext) {
  const params = await context.params;
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json({ error: "인증이 필요합니다" }, { status: 401 });
    }

    const { id } = params;

    const attachment = await prisma.attachment.findUnique({
      where: { id },
      include: {
        expense: {
          select: {
            id: true,
            requesterId: true,
          },
        },
        transaction: {
          select: {
            id: true,
          },
        },
      },
    });

    if (!attachment) {
      return NextResponse.json({ error: "첨부파일을 찾을 수 없습니다" }, { status: 404 });
    }

    // Check permission
    // - Expense attachments: requester or admin can view
    // - Transaction attachments: admin or accountant can view
    if (attachment.expense) {
      if (
        attachment.expense.requesterId !== session.user.id &&
        session.user.role !== "ADMIN"
      ) {
        return NextResponse.json({ error: "권한이 없습니다" }, { status: 403 });
      }
    } else if (attachment.transaction) {
      if (session.user.role !== "ADMIN" && session.user.role !== "ACCOUNTANT") {
        return NextResponse.json({ error: "권한이 없습니다" }, { status: 403 });
      }
    }

    // Check if file exists
    const exists = await fileExists(attachment.filename);
    if (!exists) {
      return NextResponse.json({ error: "파일이 존재하지 않습니다" }, { status: 404 });
    }

    // Read file
    const filepath = path.join(process.cwd(), "public", "uploads", attachment.filename);
    const fileBuffer = await fs.readFile(filepath);

    // Return file with appropriate headers
    return new NextResponse(fileBuffer, {
      headers: {
        "Content-Type": attachment.mimeType,
        "Content-Disposition": `attachment; filename="${encodeURIComponent(attachment.originalName)}"`,
        "Content-Length": attachment.size.toString(),
      },
    });
  } catch (error) {
    console.error("GET /api/attachments/[id] error:", error);
    return NextResponse.json(
      { error: "파일 다운로드 중 오류가 발생했습니다" },
      { status: 500 }
    );
  }
}

/**
 * DELETE /api/attachments/[id]
 * Delete an attachment file and its record
 */
export async function DELETE(request: NextRequest, context: RouteContext) {
  const params = await context.params;
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json({ error: "인증이 필요합니다" }, { status: 401 });
    }

    const { id } = params;

    const attachment = await prisma.attachment.findUnique({
      where: { id },
      include: {
        expense: {
          select: {
            id: true,
            requesterId: true,
          },
        },
        transaction: {
          select: {
            id: true,
          },
        },
      },
    });

    if (!attachment) {
      return NextResponse.json({ error: "첨부파일을 찾을 수 없습니다" }, { status: 404 });
    }

    // Check permission
    // - Expense attachments: requester or admin can delete
    // - Transaction attachments: admin can delete
    if (attachment.expense) {
      if (
        attachment.expense.requesterId !== session.user.id &&
        session.user.role !== "ADMIN"
      ) {
        return NextResponse.json({ error: "권한이 없습니다" }, { status: 403 });
      }
    } else if (attachment.transaction) {
      if (session.user.role !== "ADMIN") {
        return NextResponse.json({ error: "권한이 없습니다" }, { status: 403 });
      }
    }

    // Delete physical file
    await deleteFile(attachment.filename);

    // Delete database record
    await prisma.attachment.delete({
      where: { id },
    });

    return NextResponse.json({
      message: "첨부파일이 삭제되었습니다",
    });
  } catch (error) {
    console.error("DELETE /api/attachments/[id] error:", error);
    return NextResponse.json(
      { error: "첨부파일 삭제 중 오류가 발생했습니다" },
      { status: 500 }
    );
  }
}

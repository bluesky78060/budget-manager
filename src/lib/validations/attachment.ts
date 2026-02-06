import { z } from "zod";

/**
 * Allowed MIME types for file uploads
 */
export const ALLOWED_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/gif",
  "application/pdf",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", // .xlsx
] as const;

/**
 * Maximum file size in bytes (10MB)
 */
export const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB

/**
 * Validation schema for file upload
 */
export const attachmentUploadSchema = z.object({
  file: z
    .instanceof(File)
    .refine((file) => file.size > 0, "파일이 비어있습니다")
    .refine((file) => file.size <= MAX_FILE_SIZE, `파일 크기는 ${MAX_FILE_SIZE / (1024 * 1024)}MB 이하여야 합니다`)
    .refine(
      (file) => ALLOWED_MIME_TYPES.includes(file.type as typeof ALLOWED_MIME_TYPES[number]),
      `허용되지 않는 파일 형식입니다. 허용 형식: 이미지(JPEG, PNG, GIF), PDF, Excel(XLSX)`
    ),
  expenseId: z.string().optional(),
  transactionId: z.string().optional(),
});

/**
 * Validation for attaching to expense
 */
export const attachToExpenseSchema = z.object({
  expenseId: z.string().min(1, "지출 ID는 필수입니다"),
});

/**
 * Validation for attaching to transaction
 */
export const attachToTransactionSchema = z.object({
  transactionId: z.string().min(1, "거래 ID는 필수입니다"),
});

// Type exports
export type AttachmentUploadInput = z.infer<typeof attachmentUploadSchema>;
export type AttachToExpenseInput = z.infer<typeof attachToExpenseSchema>;
export type AttachToTransactionInput = z.infer<typeof attachToTransactionSchema>;

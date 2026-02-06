import { z } from "zod";

/**
 * Validation schemas for Expense operations
 */

export const expenseCreateSchema = z.object({
  title: z.string().min(1, "지출 제목은 필수입니다").max(200, "제목은 최대 200자까지 입력 가능합니다"),
  description: z.string().max(1000, "설명은 최대 1000자까지 입력 가능합니다").optional().nullable(),
  amount: z
    .number()
    .positive("지출 금액은 0보다 커야 합니다")
    .or(z.string().regex(/^\d+(\.\d{1,2})?$/, "올바른 금액 형식이 아닙니다")),
  categoryId: z.string().min(1, "카테고리는 필수입니다"),
  isUrgent: z.boolean().optional().default(false),
});

export const expenseUpdateSchema = z.object({
  title: z.string().min(1, "지출 제목은 필수입니다").max(200, "제목은 최대 200자까지 입력 가능합니다").optional(),
  description: z.string().max(1000, "설명은 최대 1000자까지 입력 가능합니다").optional().nullable(),
  amount: z
    .number()
    .positive("지출 금액은 0보다 커야 합니다")
    .or(z.string().regex(/^\d+(\.\d{1,2})?$/, "올바른 금액 형식이 아닙니다"))
    .optional(),
  categoryId: z.string().min(1, "카테고리는 필수입니다").optional(),
  isUrgent: z.boolean().optional(),
});

export const expenseQuerySchema = z.object({
  status: z.enum(["PENDING", "APPROVED", "REJECTED", "PAID"]).optional(),
  categoryId: z.string().optional(),
  startDate: z.string().optional().transform((val) => (val ? new Date(val) : undefined)),
  endDate: z.string().optional().transform((val) => (val ? new Date(val) : undefined)),
  page: z.string().optional().transform((val) => (val ? parseInt(val, 10) : 1)),
  limit: z.string().optional().transform((val) => (val ? parseInt(val, 10) : 20)),
});

// Type exports
export type ExpenseCreateInput = z.infer<typeof expenseCreateSchema>;
export type ExpenseUpdateInput = z.infer<typeof expenseUpdateSchema>;
export type ExpenseQueryInput = z.infer<typeof expenseQuerySchema>;

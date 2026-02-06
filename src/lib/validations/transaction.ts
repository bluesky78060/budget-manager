import { z } from "zod";

/**
 * Validation schemas for Transaction operations
 */

export const transactionCreateSchema = z.object({
  date: z.string().min(1, "날짜는 필수입니다").transform((val) => new Date(val)),
  type: z.enum(["INCOME", "EXPENSE"], {
    message: "유형은 INCOME 또는 EXPENSE여야 합니다",
  }),
  amount: z
    .number()
    .positive("금액은 0보다 커야 합니다")
    .or(z.string().regex(/^\d+(\.\d{1,2})?$/, "올바른 금액 형식이 아닙니다")),
  description: z.string().min(1, "설명은 필수입니다").max(500, "설명은 최대 500자까지 입력 가능합니다"),
  paymentMethod: z.enum(["CASH", "CARD", "TRANSFER"], {
    message: "결제 방법은 CASH, CARD, 또는 TRANSFER여야 합니다",
  }),
  expenseId: z.string().optional().nullable(),
});

export const transactionUpdateSchema = z.object({
  date: z.string().optional().transform((val) => (val ? new Date(val) : undefined)),
  type: z.enum(["INCOME", "EXPENSE"]).optional(),
  amount: z
    .number()
    .positive("금액은 0보다 커야 합니다")
    .or(z.string().regex(/^\d+(\.\d{1,2})?$/, "올바른 금액 형식이 아닙니다"))
    .optional(),
  description: z.string().min(1).max(500, "설명은 최대 500자까지 입력 가능합니다").optional(),
  paymentMethod: z.enum(["CASH", "CARD", "TRANSFER"]).optional(),
  expenseId: z.string().optional().nullable(),
});

export const transactionQuerySchema = z.object({
  type: z.enum(["INCOME", "EXPENSE"]).optional(),
  paymentMethod: z.enum(["CASH", "CARD", "TRANSFER"]).optional(),
  startDate: z.string().optional().transform((val) => (val ? new Date(val) : undefined)),
  endDate: z.string().optional().transform((val) => (val ? new Date(val) : undefined)),
  page: z.string().optional().transform((val) => (val ? parseInt(val, 10) : 1)),
  limit: z.string().optional().transform((val) => (val ? parseInt(val, 10) : 20)),
});

export const fromExpenseSchema = z.object({
  expenseId: z.string().min(1, "지출 ID는 필수입니다"),
  date: z.string().min(1, "날짜는 필수입니다").transform((val) => new Date(val)),
  paymentMethod: z.enum(["CASH", "CARD", "TRANSFER"], {
    message: "결제 방법은 CASH, CARD, 또는 TRANSFER여야 합니다",
  }),
  description: z.string().optional().nullable(),
});

// Type exports
export type TransactionCreateInput = z.infer<typeof transactionCreateSchema>;
export type TransactionUpdateInput = z.infer<typeof transactionUpdateSchema>;
export type TransactionQueryInput = z.infer<typeof transactionQuerySchema>;
export type FromExpenseInput = z.infer<typeof fromExpenseSchema>;

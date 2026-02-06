import { z } from "zod";

/**
 * Validation schemas for Budget Category operations
 */

export const budgetCategoryCreateSchema = z.object({
  name: z.string().min(1, "카테고리 이름은 필수입니다"),
  code: z
    .string()
    .min(1, "카테고리 코드는 필수입니다")
    .regex(/^[A-Z0-9_-]+$/, "카테고리 코드는 영문 대문자, 숫자, _, - 만 사용 가능합니다"),
  parentId: z.string().optional().nullable(),
});

export const budgetCategoryUpdateSchema = z.object({
  name: z.string().min(1, "카테고리 이름은 필수입니다").optional(),
  code: z
    .string()
    .min(1, "카테고리 코드는 필수입니다")
    .regex(/^[A-Z0-9_-]+$/, "카테고리 코드는 영문 대문자, 숫자, _, - 만 사용 가능합니다")
    .optional(),
  parentId: z.string().optional().nullable(),
});

/**
 * Validation schemas for Budget operations
 */

export const budgetCreateSchema = z.object({
  year: z.number().int().min(2000, "연도는 2000년 이상이어야 합니다"),
  quarter: z
    .number()
    .int()
    .min(1, "분기는 1-4 사이여야 합니다")
    .max(4, "분기는 1-4 사이여야 합니다")
    .optional()
    .nullable(),
  categoryId: z.string().min(1, "카테고리는 필수입니다"),
  amount: z
    .number()
    .positive("예산 금액은 0보다 커야 합니다")
    .or(z.string().regex(/^\d+(\.\d{1,2})?$/, "올바른 금액 형식이 아닙니다")),
  status: z.enum(["DRAFT", "PENDING", "APPROVED", "REJECTED"]).optional(),
  note: z.string().optional().nullable(),
});

export const budgetUpdateSchema = z.object({
  year: z.number().int().min(2000, "연도는 2000년 이상이어야 합니다").optional(),
  quarter: z
    .number()
    .int()
    .min(1, "분기는 1-4 사이여야 합니다")
    .max(4, "분기는 1-4 사이여야 합니다")
    .optional()
    .nullable(),
  categoryId: z.string().min(1, "카테고리는 필수입니다").optional(),
  amount: z
    .number()
    .positive("예산 금액은 0보다 커야 합니다")
    .or(z.string().regex(/^\d+(\.\d{1,2})?$/, "올바른 금액 형식이 아닙니다"))
    .optional(),
  status: z.enum(["DRAFT", "PENDING", "APPROVED", "REJECTED"]).optional(),
  note: z.string().optional().nullable(),
});

export const budgetRejectSchema = z.object({
  reason: z.string().min(1, "반려 사유를 입력해주세요").max(500, "사유는 최대 500자까지 입력 가능합니다"),
});

export const budgetQuerySchema = z.object({
  year: z.string().optional().transform((val) => (val ? parseInt(val, 10) : undefined)),
  quarter: z.string().optional().transform((val) => (val ? parseInt(val, 10) : undefined)),
  categoryId: z.string().optional(),
  status: z.enum(["DRAFT", "PENDING", "APPROVED", "REJECTED"]).optional(),
  page: z.string().optional().transform((val) => (val ? parseInt(val, 10) : 1)),
  limit: z.string().optional().transform((val) => (val ? parseInt(val, 10) : 20)),
});

// Type exports
export type BudgetCategoryCreateInput = z.infer<typeof budgetCategoryCreateSchema>;
export type BudgetCategoryUpdateInput = z.infer<typeof budgetCategoryUpdateSchema>;
export type BudgetCreateInput = z.infer<typeof budgetCreateSchema>;
export type BudgetUpdateInput = z.infer<typeof budgetUpdateSchema>;
export type BudgetRejectInput = z.infer<typeof budgetRejectSchema>;
export type BudgetQueryInput = z.infer<typeof budgetQuerySchema>;

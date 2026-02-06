"use client"

import * as React from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import * as z from "zod"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Button } from "@/components/ui/button"
import { Loader2 } from "lucide-react"
import type { Budget } from "@/hooks/useBudgets"

const budgetFormSchema = z.object({
  year: z.number().min(2000).max(2100),
  quarter: z.number().min(1).max(4).nullable(),
  categoryId: z.string().min(1, "예산항목을 선택해주세요"),
  amount: z.number().positive("금액은 0보다 커야 합니다"),
  note: z.string().optional(),
})

type BudgetFormValues = z.infer<typeof budgetFormSchema>

interface BudgetFormProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSubmit: (data: BudgetFormValues) => Promise<void>
  budget?: Budget | null
  categories?: Array<{ id: string; name: string; code: string }>
}

export function BudgetForm({
  open,
  onOpenChange,
  onSubmit,
  budget,
  categories = [],
}: BudgetFormProps) {
  const [isSubmitting, setIsSubmitting] = React.useState(false)

  const form = useForm<BudgetFormValues>({
    resolver: zodResolver(budgetFormSchema),
    defaultValues: {
      year: budget?.year ?? new Date().getFullYear(),
      quarter: budget?.quarter ?? null,
      categoryId: budget?.categoryId ?? "",
      amount: budget?.amount ?? 0,
      note: budget?.note ?? "",
    },
  })

  React.useEffect(() => {
    if (open && budget) {
      form.reset({
        year: budget.year,
        quarter: budget.quarter,
        categoryId: budget.categoryId,
        amount: budget.amount,
        note: budget.note ?? "",
      })
    } else if (open && !budget) {
      form.reset({
        year: new Date().getFullYear(),
        quarter: null,
        categoryId: "",
        amount: 0,
        note: "",
      })
    }
  }, [open, budget, form])

  const handleSubmit = async (data: BudgetFormValues) => {
    try {
      setIsSubmitting(true)
      await onSubmit(data)
      onOpenChange(false)
    } catch (error) {
      console.error("Form submission error:", error)
    } finally {
      setIsSubmitting(false)
    }
  }

  // Format number with thousand separators
  const formatNumber = (value: string) => {
    const number = value.replace(/\D/g, "")
    return number.replace(/\B(?=(\d{3})+(?!\d))/g, ",")
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle className="font-serif text-2xl">
            {budget ? "예산 수정" : "예산 등록"}
          </DialogTitle>
          <DialogDescription>
            예산 항목의 정보를 입력해주세요.
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
            <div className="grid grid-cols-2 gap-4">
              {/* Year */}
              <FormField
                control={form.control}
                name="year"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="font-mono text-xs uppercase tracking-wider text-muted-foreground">
                      연도
                    </FormLabel>
                    <Select
                      value={String(field.value)}
                      onValueChange={(value) => field.onChange(Number(value))}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {Array.from({ length: 5 }, (_, i) => new Date().getFullYear() - 1 + i).map((year) => (
                          <SelectItem key={year} value={String(year)}>
                            {year}년
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Quarter */}
              <FormField
                control={form.control}
                name="quarter"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="font-mono text-xs uppercase tracking-wider text-muted-foreground">
                      분기
                    </FormLabel>
                    <Select
                      value={field.value === null ? "annual" : String(field.value)}
                      onValueChange={(value) =>
                        field.onChange(value === "annual" ? null : Number(value))
                      }
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="annual">연간</SelectItem>
                        <SelectItem value="1">1분기</SelectItem>
                        <SelectItem value="2">2분기</SelectItem>
                        <SelectItem value="3">3분기</SelectItem>
                        <SelectItem value="4">4분기</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {/* Category */}
            <FormField
              control={form.control}
              name="categoryId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="font-mono text-xs uppercase tracking-wider text-muted-foreground">
                    예산항목
                  </FormLabel>
                  <Select value={field.value} onValueChange={field.onChange}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="예산항목 선택" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {categories.length > 0 ? (
                        categories.map((cat) => (
                          <SelectItem key={cat.id} value={cat.id}>
                            <div className="flex items-center gap-2">
                              <span className="font-mono text-xs text-muted-foreground">
                                {cat.code}
                              </span>
                              <span>{cat.name}</span>
                            </div>
                          </SelectItem>
                        ))
                      ) : (
                        <SelectItem value="placeholder" disabled>
                          예산항목이 없습니다
                        </SelectItem>
                      )}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Amount */}
            <FormField
              control={form.control}
              name="amount"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="font-mono text-xs uppercase tracking-wider text-muted-foreground">
                    금액
                  </FormLabel>
                  <FormControl>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground font-mono">
                        ₩
                      </span>
                      <Input
                        placeholder="0"
                        value={formatNumber(String(field.value || ""))}
                        onChange={(e) => {
                          const numericValue = e.target.value.replace(/\D/g, "")
                          field.onChange(Number(numericValue) || 0)
                        }}
                        className="pl-8 font-mono text-right text-lg"
                      />
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Note */}
            <FormField
              control={form.control}
              name="note"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="font-mono text-xs uppercase tracking-wider text-muted-foreground">
                    비고
                  </FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="추가 설명을 입력하세요 (선택사항)"
                      className="resize-none"
                      rows={3}
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <DialogFooter className="gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
                disabled={isSubmitting}
              >
                취소
              </Button>
              <Button
                type="submit"
                disabled={isSubmitting}
                className="bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 transition-all"
              >
                {isSubmitting && <Loader2 className="mr-2 size-4 animate-spin" />}
                {budget ? "수정" : "등록"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}

"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { ExpenseForm } from "@/components/expense"
import { useCreateExpense } from "@/hooks/useExpenses"
import { useBudgetCategories } from "@/hooks/useBudgetCategories"
import { ArrowLeft } from "lucide-react"
import { toast } from "sonner"
import type { ExpenseFormData } from "@/hooks/useExpenses"

export default function NewExpensePage() {
  const router = useRouter()
  const { createExpense } = useCreateExpense()
  const { categories } = useBudgetCategories()

  const handleSubmit = async (data: ExpenseFormData) => {
    try {
      await createExpense(data)
      toast.success("지출 요청이 등록되었습니다", {
        description: "담당자가 검토 후 승인 여부를 결정합니다",
      })
      router.push("/expenses")
    } catch (error) {
      toast.error("지출 요청 등록 실패", {
        description: error instanceof Error ? error.message : "다시 시도해주세요",
      })
      throw error
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-violet-50/30 dark:from-slate-950 dark:via-slate-900 dark:to-violet-950/20">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <Button
            variant="ghost"
            onClick={() => router.back()}
            className="mb-4 text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="size-4 mr-2" />
            뒤로 가기
          </Button>

          <h1 className="font-serif text-4xl font-bold tracking-tight mb-2 bg-gradient-to-r from-violet-600 to-indigo-600 bg-clip-text text-transparent">
            새 지출 요청
          </h1>
          <p className="text-muted-foreground text-lg">
            지출 요청 정보를 입력하여 승인을 받으세요
          </p>
        </div>

        {/* Form Card */}
        <Card className="max-w-4xl mx-auto">
          <ExpenseForm
            open={true}
            onOpenChange={(open) => {
              if (!open) router.back()
            }}
            onSubmit={handleSubmit}
            categories={categories}
          />
        </Card>
      </div>
    </div>
  )
}

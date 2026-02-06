"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { TransactionForm } from "@/components/transaction/TransactionForm"
import { useCreateTransaction } from "@/hooks/useTransactions"
import { ArrowLeft, BookOpen } from "lucide-react"
import { toast } from "sonner"
import type { TransactionFormData } from "@/hooks/useTransactions"

export default function NewTransactionPage() {
  const router = useRouter()
  const [isFormOpen, setIsFormOpen] = React.useState(true)
  const { createTransaction } = useCreateTransaction()

  const handleCreateTransaction = async (data: TransactionFormData) => {
    try {
      await createTransaction(data)
      toast.success("출납 기록이 등록되었습니다", {
        description: "잔액이 업데이트되었습니다",
      })
      router.push("/transactions")
    } catch (error) {
      toast.error("출납 기록 등록 실패", {
        description: error instanceof Error ? error.message : "다시 시도해주세요",
      })
    }
  }

  const handleOpenChange = (open: boolean) => {
    if (!open) {
      router.push("/transactions")
    }
    setIsFormOpen(open)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-slate-100 to-slate-50 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950">
      <div className="container mx-auto px-4 py-8 space-y-8">
        {/* Header */}
        <div className="space-y-4">
          <Button
            variant="ghost"
            onClick={() => router.push("/transactions")}
            className="font-mono uppercase tracking-wider hover:bg-slate-900 hover:text-white dark:hover:bg-slate-100 dark:hover:text-black transition-all"
          >
            <ArrowLeft className="size-4 mr-2" />
            목록으로
          </Button>

          <div className="flex items-center gap-4">
            <div className="p-3 bg-slate-900 dark:bg-slate-100 rounded">
              <BookOpen className="size-8 text-white dark:text-black" />
            </div>
            <div>
              <h1 className="font-mono text-5xl font-black tracking-tighter uppercase">
                새 출납 기록
              </h1>
              <p className="text-muted-foreground font-mono text-sm tracking-wide mt-1">
                NEW TRANSACTION ENTRY
              </p>
            </div>
          </div>

          <Separator className="bg-slate-900 dark:bg-slate-100 h-1" />
        </div>

        {/* Form Card */}
        <Card className="max-w-4xl mx-auto p-8 border-4 border-slate-900 dark:border-slate-100 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] dark:shadow-[8px_8px_0px_0px_rgba(255,255,255,1)]">
          <div className="space-y-6">
            <div>
              <h2 className="font-mono text-2xl font-black uppercase tracking-wider">
                거래 정보 입력
              </h2>
              <p className="text-muted-foreground font-mono text-sm mt-2">
                모든 필드를 정확히 입력해주세요
              </p>
            </div>
            <Separator className="bg-slate-200 dark:bg-slate-800" />
            <p className="text-center text-muted-foreground font-mono text-sm">
              아래 버튼을 클릭하여 양식을 열어주세요
            </p>
            <Button
              onClick={() => setIsFormOpen(true)}
              className="w-full bg-slate-900 dark:bg-slate-100 text-white dark:text-black hover:bg-slate-800 dark:hover:bg-slate-200 font-mono uppercase tracking-wider border-2 border-slate-900 dark:border-slate-100 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] dark:shadow-[4px_4px_0px_0px_rgba(255,255,255,1)] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] dark:hover:shadow-[2px_2px_0px_0px_rgba(255,255,255,1)] transition-all h-14"
            >
              출납 기록 양식 열기
            </Button>
          </div>
        </Card>
      </div>

      {/* Form Dialog */}
      <TransactionForm
        open={isFormOpen}
        onOpenChange={handleOpenChange}
        onSubmit={handleCreateTransaction}
        approvedExpenses={[
          // Mock approved expenses - in real app, fetch from API
          { id: "exp1", title: "노트북 구매", amount: 3500000 },
          { id: "exp2", title: "출장비 정산", amount: 450000 },
          { id: "exp3", title: "서버 호스팅 비용", amount: 1200000 },
        ]}
      />
    </div>
  )
}

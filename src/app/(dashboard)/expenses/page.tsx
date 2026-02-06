"use client"

import * as React from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import {
  ExpenseCard,
  ExpenseForm,
  ExpenseDetail,
  ExpenseFilters,
} from "@/components/expense"
import { useExpenses } from "@/hooks/useExpenses"
import { useBudgetCategories } from "@/hooks/useBudgetCategories"
import { Plus, LayoutGrid, List, Loader2, AlertCircle } from "lucide-react"
import { toast } from "sonner"
import type { ExpenseFilter } from "@/types"
import type { Expense, ExpenseFormData } from "@/hooks/useExpenses"

type ViewMode = "grid" | "list"

export default function ExpensesPage() {
  const [filters, setFilters] = React.useState<ExpenseFilter>({})
  const [viewMode, setViewMode] = React.useState<ViewMode>("grid")
  const [isFormOpen, setIsFormOpen] = React.useState(false)
  const [isDetailOpen, setIsDetailOpen] = React.useState(false)
  const [selectedExpense, setSelectedExpense] = React.useState<Expense | null>(null)
  const [editingExpense, setEditingExpense] = React.useState<Expense | null>(null)

  const { expenses, loading, error, createExpense, updateExpense, deleteExpense } = useExpenses(filters)
  const { categories } = useBudgetCategories()

  // Filter expenses based on search and filters
  const filteredExpenses = React.useMemo(() => {
    return expenses.filter(expense => {
      if (filters.status && expense.status !== filters.status) return false
      if (filters.categoryId && expense.categoryId !== filters.categoryId) return false
      if (filters.isUrgent !== undefined && expense.isUrgent !== filters.isUrgent) return false
      return true
    })
  }, [expenses, filters])

  const handleCreateExpense = async (data: ExpenseFormData) => {
    try {
      await createExpense(data)
      toast.success("지출 요청이 등록되었습니다", {
        description: "담당자가 검토 후 승인 여부를 결정합니다",
      })
    } catch (error) {
      toast.error("지출 요청 등록 실패", {
        description: error instanceof Error ? error.message : "다시 시도해주세요",
      })
    }
  }

  const handleUpdateExpense = async (data: ExpenseFormData) => {
    if (!editingExpense) return
    try {
      await updateExpense(editingExpense.id, data)
      toast.success("지출 요청이 수정되었습니다")
      setEditingExpense(null)
    } catch (error) {
      toast.error("지출 요청 수정 실패", {
        description: error instanceof Error ? error.message : "다시 시도해주세요",
      })
    }
  }

  const handleDeleteExpense = async () => {
    if (!selectedExpense) return
    if (!confirm("정말 이 지출 요청을 삭제하시겠습니까?")) return

    try {
      await deleteExpense(selectedExpense.id)
      toast.success("지출 요청이 삭제되었습니다")
      setSelectedExpense(null)
      setIsDetailOpen(false)
    } catch (error) {
      toast.error("지출 요청 삭제 실패", {
        description: error instanceof Error ? error.message : "다시 시도해주세요",
      })
    }
  }

  const handleExpenseClick = (expense: Expense) => {
    setSelectedExpense(expense)
    setIsDetailOpen(true)
  }

  const handleEdit = () => {
    if (selectedExpense) {
      setEditingExpense(selectedExpense)
      setIsFormOpen(true)
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900 dark:text-slate-100">
            지출 관리
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            지출 요청을 등록하고 승인 상태를 관리합니다
          </p>
        </div>

        <Button
          onClick={() => {
            setEditingExpense(null)
            setIsFormOpen(true)
          }}
          className="gap-2"
        >
          <Plus className="size-5" />
          새 지출 요청
        </Button>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="p-5 bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-800 dark:to-slate-900 border border-slate-200 dark:border-slate-700 shadow-sm">
          <div className="space-y-2">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              검토대기
            </p>
            <p className="text-lg font-semibold text-slate-900 dark:text-slate-100">
              {expenses.filter(e => e.status === "PENDING").length}
            </p>
          </div>
        </Card>
        <Card className="p-5 bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-800 dark:to-slate-900 border border-slate-200 dark:border-slate-700 shadow-sm">
          <div className="space-y-2">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              승인
            </p>
            <p className="text-lg font-semibold text-slate-900 dark:text-slate-100">
              {expenses.filter(e => e.status === "APPROVED").length}
            </p>
          </div>
        </Card>
        <Card className="p-5 bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-800 dark:to-slate-900 border border-slate-200 dark:border-slate-700 shadow-sm">
          <div className="space-y-2">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              반려
            </p>
            <p className="text-lg font-semibold text-slate-900 dark:text-slate-100">
              {expenses.filter(e => e.status === "REJECTED").length}
            </p>
          </div>
        </Card>
        <Card className="p-5 bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-800 dark:to-slate-900 border border-slate-200 dark:border-slate-700 shadow-sm">
          <div className="space-y-2">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              지급완료
            </p>
            <p className="text-lg font-semibold text-slate-900 dark:text-slate-100">
              {expenses.filter(e => e.status === "PAID").length}
            </p>
          </div>
        </Card>
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Filters Sidebar */}
        <div className="lg:col-span-1">
          <ExpenseFilters
            filters={filters}
            onFiltersChange={setFilters}
            categories={categories}
          />
        </div>

        {/* Expense List */}
        <div className="lg:col-span-3 space-y-4">
            {/* View Mode Toggle */}
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">
                  총 <span className="font-bold text-foreground">{filteredExpenses.length}</span>개의 지출 요청
                </p>
              </div>

              <div className="flex items-center gap-2">
                <Button
                  variant={viewMode === "grid" ? "default" : "outline"}
                  size="sm"
                  onClick={() => setViewMode("grid")}
                >
                  <LayoutGrid className="size-4" />
                </Button>
                <Button
                  variant={viewMode === "list" ? "default" : "outline"}
                  size="sm"
                  onClick={() => setViewMode("list")}
                >
                  <List className="size-4" />
                </Button>
              </div>
            </div>

          {/* Loading State */}
          {loading && (
            <div className="flex items-center justify-center py-20">
              <div className="text-center space-y-4">
                <Loader2 className="size-12 animate-spin mx-auto text-slate-600" />
                <p className="text-muted-foreground">로딩 중...</p>
              </div>
            </div>
          )}

          {/* Error State */}
          {error && (
            <Card className="p-8 border-rose-200 dark:border-rose-800">
              <div className="flex items-center gap-3 text-rose-600 dark:text-rose-400">
                <AlertCircle className="size-6" />
                <div>
                  <p className="font-semibold">오류가 발생했습니다</p>
                  <p className="text-sm">{error}</p>
                </div>
              </div>
            </Card>
          )}

          {/* Empty State */}
          {!loading && !error && filteredExpenses.length === 0 && (
            <Card className="p-20 text-center">
              <div className="max-w-md mx-auto space-y-4">
                <div className="size-20 mx-auto bg-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center">
                  <AlertCircle className="size-10 text-muted-foreground" />
                </div>
                <div>
                  <h3 className="font-semibold text-xl mb-2">지출 요청이 없습니다</h3>
                  <p className="text-muted-foreground">
                    새 지출 요청을 등록하여 시작하세요
                  </p>
                </div>
                <Button
                  onClick={() => setIsFormOpen(true)}
                  variant="outline"
                >
                  <Plus className="size-4 mr-2" />
                  지출 요청 등록
                </Button>
              </div>
            </Card>
          )}

          {/* Expense Grid/List */}
          {!loading && !error && filteredExpenses.length > 0 && (
            <div
              className={
                viewMode === "grid"
                  ? "grid grid-cols-1 md:grid-cols-2 gap-4"
                  : "space-y-4"
              }
            >
              {filteredExpenses.map((expense) => (
                <ExpenseCard
                  key={expense.id}
                  expense={expense}
                  onClick={() => handleExpenseClick(expense)}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Form Dialog */}
      <ExpenseForm
        open={isFormOpen}
        onOpenChange={setIsFormOpen}
        onSubmit={editingExpense ? handleUpdateExpense : handleCreateExpense}
        expense={editingExpense}
        categories={categories}
      />

      {/* Detail Dialog */}
      <ExpenseDetail
        expense={selectedExpense}
        open={isDetailOpen}
        onOpenChange={setIsDetailOpen}
        onEdit={handleEdit}
        onDelete={handleDeleteExpense}
      />
    </div>
  )
}

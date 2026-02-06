"use client"

import * as React from "react"
import { Button } from "@/components/ui/button"
import { TransactionSummaryCard } from "@/components/transaction/TransactionSummaryCard"
import { TransactionFilters } from "@/components/transaction/TransactionFilters"
import { TransactionTable } from "@/components/transaction/TransactionTable"
import { TransactionForm } from "@/components/transaction/TransactionForm"
import {
  useTransactions,
  useTransactionSummary,
  type Transaction,
  type TransactionFormData,
} from "@/hooks/useTransactions"
import { Plus, Loader2, AlertCircle, BookOpen } from "lucide-react"
import { toast } from "sonner"
import type { TransactionFilter } from "@/types"
import { Card } from "@/components/ui/card"

export default function TransactionsPage() {
  const [filters, setFilters] = React.useState<TransactionFilter>({})
  const [searchQuery, setSearchQuery] = React.useState("")
  const [isFormOpen, setIsFormOpen] = React.useState(false)
  const [selectedTransaction, setSelectedTransaction] = React.useState<Transaction | null>(null)

  const {
    transactions,
    loading,
    error,
    createTransaction,
    updateTransaction,
  } = useTransactions(filters)
  const summary = useTransactionSummary()

  // Filter transactions based on search query
  const filteredTransactions = React.useMemo(() => {
    if (!searchQuery.trim()) return transactions

    return transactions.filter((transaction) =>
      transaction.description.toLowerCase().includes(searchQuery.toLowerCase())
    )
  }, [transactions, searchQuery])

  const handleCreateTransaction = async (data: TransactionFormData) => {
    try {
      await createTransaction(data)
      toast.success("출납 기록이 등록되었습니다", {
        description: "잔액이 업데이트되었습니다",
      })
    } catch (error) {
      toast.error("출납 기록 등록 실패", {
        description: error instanceof Error ? error.message : "다시 시도해주세요",
      })
    }
  }

  const handleUpdateTransaction = async (data: TransactionFormData) => {
    if (!selectedTransaction) return
    try {
      await updateTransaction(selectedTransaction.id, data)
      toast.success("출납 기록이 수정되었습니다")
      setSelectedTransaction(null)
    } catch (error) {
      toast.error("출납 기록 수정 실패", {
        description: error instanceof Error ? error.message : "다시 시도해주세요",
      })
    }
  }

  const handleRowClick = (transaction: Transaction) => {
    setSelectedTransaction(transaction)
    setIsFormOpen(true)
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold text-slate-900 dark:text-slate-100">
            출납 장부
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            수입과 지출 내역을 관리합니다
          </p>
        </div>
        <Button
          onClick={() => {
            setSelectedTransaction(null)
            setIsFormOpen(true)
          }}
          className="gap-2"
        >
          <Plus className="size-4" />
          새 기록
        </Button>
      </div>

      {/* Summary Cards */}
      <TransactionSummaryCard summary={summary} />

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Filters Sidebar */}
        <div className="lg:col-span-1">
          <TransactionFilters
            filters={filters}
            onFiltersChange={setFilters}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
          />
        </div>

        {/* Transaction Table */}
        <div className="lg:col-span-3 space-y-3">
          {/* Table Header */}
          <div className="flex items-center justify-between px-1">
            <p className="text-sm text-slate-600 dark:text-slate-400">
              총{" "}
              <span className="font-semibold text-slate-900 dark:text-slate-100">
                {filteredTransactions.length}
              </span>
              건의 기록
            </p>
          </div>

          {/* Loading State */}
          {loading && (
            <Card className="p-16 text-center border border-slate-200 dark:border-slate-800">
              <div className="space-y-3">
                <Loader2 className="size-8 animate-spin mx-auto text-slate-400" />
                <p className="text-sm text-slate-500">
                  로딩 중...
                </p>
              </div>
            </Card>
          )}

          {/* Error State */}
          {error && (
            <Card className="p-6 border border-rose-200 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/20">
              <div className="flex items-center gap-3 text-rose-700 dark:text-rose-400">
                <AlertCircle className="size-5" />
                <div>
                  <p className="font-medium">오류 발생</p>
                  <p className="text-sm">{error}</p>
                </div>
              </div>
            </Card>
          )}

          {/* Empty State */}
          {!loading && !error && filteredTransactions.length === 0 && (
            <Card className="p-16 text-center border border-slate-200 dark:border-slate-800">
              <div className="max-w-sm mx-auto space-y-4">
                <div className="size-16 mx-auto bg-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center">
                  <BookOpen className="size-8 text-slate-400" />
                </div>
                <div>
                  <h3 className="font-medium text-slate-900 dark:text-slate-100 mb-1">
                    출납 기록 없음
                  </h3>
                  <p className="text-sm text-slate-500 dark:text-slate-400">
                    {searchQuery
                      ? "검색 결과가 없습니다"
                      : "새 출납 기록을 등록하여 시작하세요"}
                  </p>
                </div>
                {!searchQuery && (
                  <Button
                    onClick={() => setIsFormOpen(true)}
                    variant="outline"
                    className="gap-2"
                  >
                    <Plus className="size-4" />
                    출납 기록 등록
                  </Button>
                )}
              </div>
            </Card>
          )}

          {/* Transaction Table */}
          {!loading && !error && filteredTransactions.length > 0 && (
            <TransactionTable
              transactions={filteredTransactions}
              loading={loading}
              onRowClick={handleRowClick}
            />
          )}
        </div>
      </div>

      {/* Form Dialog */}
      <TransactionForm
        open={isFormOpen}
        onOpenChange={setIsFormOpen}
        onSubmit={selectedTransaction ? handleUpdateTransaction : handleCreateTransaction}
        transaction={selectedTransaction}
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

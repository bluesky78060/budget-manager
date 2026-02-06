"use client"

import * as React from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Search, X, Filter, TrendingUp, TrendingDown, Banknote, CreditCard, ArrowRightLeft } from "lucide-react"
import type { TransactionType, PaymentMethod, TransactionFilter } from "@/types"

interface TransactionFiltersProps {
  filters: TransactionFilter
  onFiltersChange: (filters: TransactionFilter) => void
  searchQuery: string
  onSearchChange: (query: string) => void
}

const typeOptions: Array<{ value: TransactionType; label: string; icon: typeof TrendingUp }> = [
  { value: "INCOME", label: "수입", icon: TrendingUp },
  { value: "EXPENSE", label: "지출", icon: TrendingDown },
]

const paymentMethodOptions: Array<{ value: PaymentMethod; label: string; icon: typeof Banknote }> = [
  { value: "CASH", label: "현금", icon: Banknote },
  { value: "CARD", label: "카드", icon: CreditCard },
  { value: "TRANSFER", label: "이체", icon: ArrowRightLeft },
]

export function TransactionFilters({
  filters,
  onFiltersChange,
  searchQuery,
  onSearchChange,
}: TransactionFiltersProps) {
  const handleTypeToggle = (type: TransactionType) => {
    const newType = filters.type === type ? undefined : type
    onFiltersChange({
      ...filters,
      type: newType,
    })
  }

  const handlePaymentMethodToggle = (method: PaymentMethod) => {
    const newMethod = filters.paymentMethod === method ? undefined : method
    onFiltersChange({
      ...filters,
      paymentMethod: newMethod,
    })
  }

  const clearFilters = () => {
    onSearchChange("")
    onFiltersChange({})
  }

  const activeFilterCount = Object.values(filters).filter(Boolean).length + (searchQuery ? 1 : 0)

  return (
    <Card className="p-5 space-y-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Filter className="size-4 text-slate-500" />
          <h3 className="text-sm font-medium text-slate-700 dark:text-slate-300">필터</h3>
          {activeFilterCount > 0 && (
            <Badge variant="secondary" className="text-xs px-1.5 py-0.5">
              {activeFilterCount}
            </Badge>
          )}
        </div>
        {activeFilterCount > 0 && (
          <Button
            variant="ghost"
            size="sm"
            onClick={clearFilters}
            className="h-7 text-xs text-slate-500 hover:text-slate-700"
          >
            <X className="size-3 mr-1" />
            초기화
          </Button>
        )}
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-slate-400 pointer-events-none" />
        <Input
          placeholder="설명 검색..."
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          className="pl-9 h-9 text-sm bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700"
        />
      </div>

      {/* Type Filters */}
      <div className="space-y-2">
        <label className="text-xs font-medium text-slate-500 dark:text-slate-400">
          거래 유형
        </label>
        <div className="flex gap-2">
          {typeOptions.map((option) => {
            const isActive = filters.type === option.value
            const Icon = option.icon
            return (
              <Button
                key={option.value}
                variant={isActive ? "default" : "outline"}
                size="sm"
                onClick={() => handleTypeToggle(option.value)}
                className={`
                  flex-1 h-9 text-xs transition-all
                  ${isActive
                    ? option.value === "INCOME"
                      ? "bg-blue-500 hover:bg-blue-600 text-white border-blue-500"
                      : "bg-rose-500 hover:bg-rose-600 text-white border-rose-500"
                    : "bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700"
                  }
                `}
              >
                <Icon className="size-3.5 mr-1.5" />
                {option.label}
              </Button>
            )
          })}
        </div>
      </div>

      {/* Payment Method Filters */}
      <div className="space-y-2">
        <label className="text-xs font-medium text-slate-500 dark:text-slate-400">
          결제 방법
        </label>
        <div className="flex flex-col gap-1.5">
          {paymentMethodOptions.map((option) => {
            const isActive = filters.paymentMethod === option.value
            const Icon = option.icon
            return (
              <Button
                key={option.value}
                variant={isActive ? "default" : "outline"}
                size="sm"
                onClick={() => handlePaymentMethodToggle(option.value)}
                className={`
                  justify-start h-9 text-xs transition-all
                  ${isActive
                    ? "bg-slate-800 hover:bg-slate-900 text-white dark:bg-slate-200 dark:hover:bg-slate-300 dark:text-slate-900"
                    : "bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700"
                  }
                `}
              >
                <Icon className="size-3.5 mr-2" />
                {option.label}
              </Button>
            )
          })}
        </div>
      </div>
    </Card>
  )
}

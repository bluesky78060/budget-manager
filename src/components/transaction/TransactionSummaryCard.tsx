"use client"

import * as React from "react"
import { Card } from "@/components/ui/card"
import { TrendingUp, TrendingDown, Wallet, Activity } from "lucide-react"
import { formatCurrency } from "@/lib/utils"
import { cn } from "@/lib/utils"
import type { TransactionSummary } from "@/hooks/useTransactions"

interface TransactionSummaryCardProps {
  summary: TransactionSummary
}

export function TransactionSummaryCard({ summary }: TransactionSummaryCardProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      {/* Current Balance */}
      <Card className="p-5 bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-800 dark:to-slate-900 border border-slate-200 dark:border-slate-700 shadow-sm hover:shadow-md transition-shadow">
        <div className="flex items-center justify-between">
          <div className="space-y-1">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              현재 잔액
            </p>
            <p className="text-lg font-semibold text-slate-900 dark:text-slate-100">
              {formatCurrency(summary.currentBalance)}
            </p>
          </div>
          <div className="p-2.5 bg-slate-200 dark:bg-slate-700 rounded-lg">
            <Wallet className="size-4 text-slate-600 dark:text-slate-300" />
          </div>
        </div>
      </Card>

      {/* Total Income */}
      <Card className="p-5 bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-950 dark:to-blue-900 border border-blue-200 dark:border-blue-800 shadow-sm hover:shadow-md transition-shadow">
        <div className="flex items-center justify-between">
          <div className="space-y-1">
            <p className="text-xs font-medium text-blue-600 dark:text-blue-400">
              총 수입
            </p>
            <p className="text-lg font-semibold text-blue-700 dark:text-blue-300">
              +{formatCurrency(summary.totalIncome)}
            </p>
          </div>
          <div className="p-2.5 bg-blue-200 dark:bg-blue-800 rounded-lg">
            <TrendingUp className="size-4 text-blue-600 dark:text-blue-300" />
          </div>
        </div>
      </Card>

      {/* Total Expense */}
      <Card className="p-5 bg-gradient-to-br from-rose-50 to-rose-100 dark:from-rose-950 dark:to-rose-900 border border-rose-200 dark:border-rose-800 shadow-sm hover:shadow-md transition-shadow">
        <div className="flex items-center justify-between">
          <div className="space-y-1">
            <p className="text-xs font-medium text-rose-600 dark:text-rose-400">
              총 지출
            </p>
            <p className="text-lg font-semibold text-rose-700 dark:text-rose-300">
              -{formatCurrency(summary.totalExpense)}
            </p>
          </div>
          <div className="p-2.5 bg-rose-200 dark:bg-rose-800 rounded-lg">
            <TrendingDown className="size-4 text-rose-600 dark:text-rose-300" />
          </div>
        </div>
      </Card>

      {/* Net Change */}
      <Card className={cn(
        "p-5 border shadow-sm hover:shadow-md transition-shadow",
        summary.netChange >= 0
          ? "bg-gradient-to-br from-emerald-50 to-emerald-100 dark:from-emerald-950 dark:to-emerald-900 border-emerald-200 dark:border-emerald-800"
          : "bg-gradient-to-br from-amber-50 to-amber-100 dark:from-amber-950 dark:to-amber-900 border-amber-200 dark:border-amber-800"
      )}>
        <div className="flex items-center justify-between">
          <div className="space-y-1">
            <p className={cn(
              "text-xs font-medium",
              summary.netChange >= 0
                ? "text-emerald-600 dark:text-emerald-400"
                : "text-amber-600 dark:text-amber-400"
            )}>
              순증감액
            </p>
            <p className={cn(
              "text-lg font-semibold",
              summary.netChange >= 0
                ? "text-emerald-700 dark:text-emerald-300"
                : "text-amber-700 dark:text-amber-300"
            )}>
              {summary.netChange >= 0 ? "+" : ""}
              {formatCurrency(summary.netChange)}
            </p>
          </div>
          <div className={cn(
            "p-2.5 rounded-lg",
            summary.netChange >= 0
              ? "bg-emerald-200 dark:bg-emerald-800"
              : "bg-amber-200 dark:bg-amber-800"
          )}>
            <Activity className={cn(
              "size-4",
              summary.netChange >= 0
                ? "text-emerald-600 dark:text-emerald-300"
                : "text-amber-600 dark:text-amber-300"
            )} />
          </div>
        </div>
      </Card>
    </div>
  )
}

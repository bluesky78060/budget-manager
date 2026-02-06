"use client"

import * as React from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { cn } from "@/lib/utils"
import { TrendingUp, TrendingDown, Wallet } from "lucide-react"

interface BalanceCardProps {
  balance: number
  monthlyIncome: number
  monthlyExpense: number
  previousMonthBalance?: number
  loading?: boolean
  className?: string
}

export function BalanceCard({
  balance,
  monthlyIncome,
  monthlyExpense,
  previousMonthBalance,
  loading,
  className,
}: BalanceCardProps) {
  const netChange = monthlyIncome - monthlyExpense
  const isPositive = netChange >= 0

  const balanceChange = previousMonthBalance
    ? ((balance - previousMonthBalance) / previousMonthBalance) * 100
    : 0

  if (loading) {
    return (
      <Card className={className}>
        <CardHeader>
          <Skeleton className="h-5 w-32" />
        </CardHeader>
        <CardContent className="space-y-4">
          <Skeleton className="h-16 w-48" />
          <div className="flex gap-4">
            <Skeleton className="h-20 flex-1" />
            <Skeleton className="h-20 flex-1" />
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className={cn("group transition-all hover:shadow-lg", className)}>
      <CardHeader>
        <CardTitle className="text-base font-semibold tracking-tight flex items-center gap-2">
          <Wallet className="h-5 w-5 text-muted-foreground" />
          현재 잔액
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Main balance */}
        <div className="space-y-2">
          <div className="flex items-baseline gap-2">
            <h2 className="text-5xl font-bold tabular-nums tracking-tight">
              {balance.toLocaleString()}
            </h2>
            <span className="text-2xl font-semibold text-muted-foreground">원</span>
          </div>

          {previousMonthBalance !== undefined && (
            <div className={cn(
              "inline-flex items-center gap-1.5 text-sm font-medium px-3 py-1 rounded-full",
              isPositive
                ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400"
                : "bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-400"
            )}>
              {isPositive ? (
                <TrendingUp className="h-4 w-4" />
              ) : (
                <TrendingDown className="h-4 w-4" />
              )}
              <span>
                {isPositive ? '+' : ''}{balanceChange.toFixed(1)}%
                <span className="text-xs opacity-75 ml-1">vs 전월</span>
              </span>
            </div>
          )}
        </div>

        {/* Monthly breakdown */}
        <div className="grid grid-cols-2 gap-4">
          {/* Income */}
          <div className="space-y-2 p-4 rounded-lg bg-gradient-to-br from-emerald-50 to-teal-50 dark:from-emerald-950/20 dark:to-teal-950/20 border border-emerald-200/50 dark:border-emerald-900/50">
            <div className="flex items-center gap-2">
              <div className="h-2 w-2 rounded-full bg-emerald-500 shadow-sm shadow-emerald-500/50" />
              <span className="text-xs font-medium text-emerald-900 dark:text-emerald-100">
                이번 달 수입
              </span>
            </div>
            <div className="space-y-1">
              <div className="text-2xl font-bold text-emerald-700 dark:text-emerald-400 tabular-nums">
                +{monthlyIncome.toLocaleString()}
              </div>
              <div className="text-xs text-emerald-600 dark:text-emerald-500">원</div>
            </div>
          </div>

          {/* Expense */}
          <div className="space-y-2 p-4 rounded-lg bg-gradient-to-br from-rose-50 to-pink-50 dark:from-rose-950/20 dark:to-pink-950/20 border border-rose-200/50 dark:border-rose-900/50">
            <div className="flex items-center gap-2">
              <div className="h-2 w-2 rounded-full bg-rose-500 shadow-sm shadow-rose-500/50" />
              <span className="text-xs font-medium text-rose-900 dark:text-rose-100">
                이번 달 지출
              </span>
            </div>
            <div className="space-y-1">
              <div className="text-2xl font-bold text-rose-700 dark:text-rose-400 tabular-nums">
                -{monthlyExpense.toLocaleString()}
              </div>
              <div className="text-xs text-rose-600 dark:text-rose-500">원</div>
            </div>
          </div>
        </div>

        {/* Net change */}
        <div className="pt-4 border-t">
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">이번 달 순변동</span>
            <div className={cn(
              "text-lg font-bold tabular-nums",
              isPositive
                ? "text-emerald-600 dark:text-emerald-400"
                : "text-rose-600 dark:text-rose-400"
            )}>
              {isPositive ? '+' : ''}{netChange.toLocaleString()}원
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

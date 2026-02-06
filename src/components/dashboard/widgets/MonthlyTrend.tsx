"use client"

import * as React from "react"
import { LineChart, Line, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { cn } from "@/lib/utils"
import { TrendingUp, TrendingDown } from "lucide-react"

interface MonthlyData {
  month: string
  income: number
  expense: number
}

interface MonthlyTrendProps {
  data: MonthlyData[]
  loading?: boolean
  className?: string
}

export function MonthlyTrend({ data, loading, className }: MonthlyTrendProps) {
  const latestMonth = data[data.length - 1]
  const previousMonth = data[data.length - 2]

  const expenseChange = previousMonth
    ? ((latestMonth?.expense - previousMonth.expense) / previousMonth.expense) * 100
    : 0

  const isIncreasing = expenseChange > 0

  if (loading) {
    return (
      <Card className={className}>
        <CardHeader>
          <Skeleton className="h-5 w-32" />
          <Skeleton className="h-4 w-48 mt-2" />
        </CardHeader>
        <CardContent>
          <Skeleton className="h-[200px] w-full" />
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className={cn("group transition-all hover:shadow-lg", className)}>
      <CardHeader>
        <div className="flex items-start justify-between">
          <div className="space-y-1">
            <CardTitle className="text-base font-semibold tracking-tight">월별 수입/지출 추이</CardTitle>
            <CardDescription className="flex items-center gap-2">
              <span>최근 6개월</span>
              {previousMonth && (
                <span className={cn(
                  "inline-flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-full",
                  isIncreasing
                    ? "bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-400"
                    : "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400"
                )}>
                  {isIncreasing ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
                  {Math.abs(expenseChange).toFixed(1)}%
                </span>
              )}
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={200}>
          <LineChart data={data} margin={{ top: 5, right: 10, left: 10, bottom: 5 }}>
            <defs>
              <linearGradient id="incomeGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#10b981" stopOpacity={0.8} />
                <stop offset="100%" stopColor="#06b6d4" stopOpacity={0.8} />
              </linearGradient>
              <linearGradient id="expenseGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#f43f5e" stopOpacity={0.8} />
                <stop offset="100%" stopColor="#ec4899" stopOpacity={0.8} />
              </linearGradient>
            </defs>
            <XAxis
              dataKey="month"
              stroke="currentColor"
              className="text-muted-foreground"
              fontSize={12}
              tickLine={false}
              axisLine={false}
            />
            <YAxis
              stroke="currentColor"
              className="text-muted-foreground"
              fontSize={12}
              tickLine={false}
              axisLine={false}
              tickFormatter={(value) => `${(value / 1000000).toFixed(0)}M`}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: 'hsl(var(--card))',
                border: '1px solid hsl(var(--border))',
                borderRadius: '8px',
                boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
              }}
              labelStyle={{ color: 'hsl(var(--foreground))', fontWeight: 600 }}
              formatter={(value, name) => {
                const displayValue = typeof value === 'number' ? value.toLocaleString() : String(value)
                return [
                  `${displayValue}원`,
                  name === 'income' ? '수입' : '지출'
                ] as [string, string]
              }}
            />
            <Line
              type="monotone"
              dataKey="income"
              stroke="url(#incomeGradient)"
              strokeWidth={3}
              dot={{ fill: '#10b981', strokeWidth: 2, r: 4 }}
              activeDot={{ r: 6 }}
              name="income"
            />
            <Line
              type="monotone"
              dataKey="expense"
              stroke="url(#expenseGradient)"
              strokeWidth={3}
              dot={{ fill: '#f43f5e', strokeWidth: 2, r: 4 }}
              activeDot={{ r: 6 }}
              name="expense"
            />
          </LineChart>
        </ResponsiveContainer>

        {/* Legend */}
        <div className="flex items-center justify-center gap-6 mt-4 text-sm">
          <div className="flex items-center gap-2">
            <div className="h-3 w-3 rounded-full bg-gradient-to-b from-emerald-500 to-cyan-500" />
            <span className="text-muted-foreground">수입</span>
            <span className="font-semibold tabular-nums">
              {latestMonth?.income.toLocaleString()}원
            </span>
          </div>
          <div className="flex items-center gap-2">
            <div className="h-3 w-3 rounded-full bg-gradient-to-b from-rose-500 to-pink-500" />
            <span className="text-muted-foreground">지출</span>
            <span className="font-semibold tabular-nums">
              {latestMonth?.expense.toLocaleString()}원
            </span>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

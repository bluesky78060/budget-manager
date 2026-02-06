"use client"

import * as React from "react"
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from "recharts"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { cn } from "@/lib/utils"
import type { ExpenseStatus } from "@/types"

interface StatusData {
  status: ExpenseStatus
  count: number
  amount: number
}

interface ExpenseByStatusProps {
  data: StatusData[]
  loading?: boolean
  className?: string
}

const STATUS_CONFIG: Record<ExpenseStatus, { label: string; color: string }> = {
  PENDING: { label: "대기중", color: "#f59e0b" },
  APPROVED: { label: "승인됨", color: "#10b981" },
  REJECTED: { label: "반려됨", color: "#ef4444" },
  PAID: { label: "지급완료", color: "#3b82f6" },
}

export function ExpenseByStatus({ data, loading, className }: ExpenseByStatusProps) {
  const totalCount = data.reduce((sum, item) => sum + item.count, 0)
  const totalAmount = data.reduce((sum, item) => sum + item.amount, 0)

  const chartData = data.map(item => ({
    name: STATUS_CONFIG[item.status].label,
    value: item.count,
    amount: item.amount,
    color: STATUS_CONFIG[item.status].color,
  }))

  if (loading) {
    return (
      <Card className={className}>
        <CardHeader>
          <Skeleton className="h-5 w-32" />
        </CardHeader>
        <CardContent className="flex items-center justify-center">
          <Skeleton className="h-[240px] w-[240px] rounded-full" />
        </CardContent>
      </Card>
    )
  }

  if (totalCount === 0) {
    return (
      <Card className={className}>
        <CardHeader>
          <CardTitle className="text-base font-semibold tracking-tight">상태별 지출 현황</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <div className="text-muted-foreground text-sm">
              지출 데이터가 없습니다
            </div>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className={cn("group transition-all hover:shadow-lg", className)}>
      <CardHeader>
        <CardTitle className="text-base font-semibold tracking-tight">상태별 지출 현황</CardTitle>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={240}>
          <PieChart>
            <defs>
              {chartData.map((entry, index) => (
                <linearGradient key={index} id={`gradient-${index}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={entry.color} stopOpacity={1} />
                  <stop offset="100%" stopColor={entry.color} stopOpacity={0.7} />
                </linearGradient>
              ))}
            </defs>
            <Pie
              data={chartData}
              cx="50%"
              cy="50%"
              innerRadius={60}
              outerRadius={90}
              paddingAngle={2}
              dataKey="value"
            >
              {chartData.map((entry, index) => (
                <Cell
                  key={`cell-${index}`}
                  fill={`url(#gradient-${index})`}
                  className="transition-all hover:opacity-80"
                  stroke="hsl(var(--background))"
                  strokeWidth={2}
                />
              ))}
            </Pie>
            <Tooltip
              contentStyle={{
                backgroundColor: 'hsl(var(--card))',
                border: '1px solid hsl(var(--border))',
                borderRadius: '8px',
                boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
              }}
              formatter={(value, name, props) => {
                const count = typeof value === 'number' ? value : 0
                const amount = props.payload?.amount || 0
                return [
                  `${count}건 (${amount.toLocaleString()}원)`,
                  String(name)
                ] as [string, string]
              }}
            />
          </PieChart>
        </ResponsiveContainer>

        {/* Status breakdown */}
        <div className="mt-4 space-y-3">
          {data.map(item => {
            const config = STATUS_CONFIG[item.status]
            const percentage = (item.count / totalCount) * 100

            return (
              <div key={item.status} className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2">
                  <div
                    className="h-3 w-3 rounded-full ring-2 ring-background shadow-sm"
                    style={{ backgroundColor: config.color }}
                  />
                  <span className="font-medium">{config.label}</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-muted-foreground tabular-nums">
                    {item.count}건 ({percentage.toFixed(0)}%)
                  </span>
                  <span className="font-semibold tabular-nums min-w-[100px] text-right">
                    {item.amount.toLocaleString()}원
                  </span>
                </div>
              </div>
            )
          })}

          <div className="pt-3 border-t flex items-center justify-between">
            <span className="font-medium">전체</span>
            <div className="flex items-center gap-3">
              <span className="text-muted-foreground tabular-nums">
                {totalCount}건
              </span>
              <span className="text-lg font-bold tabular-nums min-w-[100px] text-right">
                {totalAmount.toLocaleString()}원
              </span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

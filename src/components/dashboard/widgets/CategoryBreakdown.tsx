"use client"

import * as React from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { cn } from "@/lib/utils"

interface CategoryData {
  name: string
  amount: number
  color: string
}

interface CategoryBreakdownProps {
  data: CategoryData[]
  loading?: boolean
  className?: string
}

export function CategoryBreakdown({ data, loading, className }: CategoryBreakdownProps) {
  const total = data.reduce((sum, item) => sum + item.amount, 0)

  // Sort by amount and take top 5
  const topCategories = [...data]
    .sort((a, b) => b.amount - a.amount)
    .slice(0, 5)

  if (loading) {
    return (
      <Card className={className}>
        <CardHeader>
          <Skeleton className="h-5 w-32" />
        </CardHeader>
        <CardContent className="space-y-3">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="space-y-2">
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-2 w-full" />
            </div>
          ))}
        </CardContent>
      </Card>
    )
  }

  if (topCategories.length === 0) {
    return (
      <Card className={className}>
        <CardHeader>
          <CardTitle className="text-base font-semibold tracking-tight">카테고리별 지출</CardTitle>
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
        <CardTitle className="text-base font-semibold tracking-tight">카테고리별 지출</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {topCategories.map((category, index) => {
          const percentage = (category.amount / total) * 100

          return (
            <div key={category.name} className="space-y-2 group/item">
              <div className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2">
                  <div
                    className="h-3 w-3 rounded-full ring-2 ring-background shadow-sm"
                    style={{ backgroundColor: category.color }}
                  />
                  <span className="font-medium">{category.name}</span>
                  <span className="text-xs text-muted-foreground">
                    #{index + 1}
                  </span>
                </div>
                <div className="flex items-baseline gap-2">
                  <span className="text-muted-foreground tabular-nums">
                    {percentage.toFixed(1)}%
                  </span>
                  <span className="font-semibold tabular-nums">
                    {category.amount.toLocaleString()}원
                  </span>
                </div>
              </div>

              {/* Horizontal bar */}
              <div className="relative h-2 bg-muted rounded-full overflow-hidden">
                <div
                  className="absolute inset-y-0 left-0 rounded-full transition-all duration-1000 ease-out"
                  style={{
                    width: `${percentage}%`,
                    backgroundColor: category.color,
                    boxShadow: `0 0 8px ${category.color}40`
                  }}
                />
              </div>
            </div>
          )
        })}

        {/* Total */}
        <div className="pt-4 border-t flex items-center justify-between">
          <span className="text-sm font-medium">전체 지출</span>
          <span className="text-lg font-bold tabular-nums">
            {total.toLocaleString()}원
          </span>
        </div>
      </CardContent>
    </Card>
  )
}

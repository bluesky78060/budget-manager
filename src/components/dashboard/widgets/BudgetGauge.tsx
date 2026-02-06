"use client"

import * as React from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { cn } from "@/lib/utils"

interface BudgetGaugeProps {
  title: string
  budgetAmount: number
  spentAmount: number
  size?: "sm" | "md" | "lg"
  loading?: boolean
  className?: string
}

export function BudgetGauge({
  title,
  budgetAmount,
  spentAmount,
  size = "md",
  loading,
  className,
}: BudgetGaugeProps) {
  const percentage = budgetAmount > 0 ? (spentAmount / budgetAmount) * 100 : 0
  const clampedPercentage = Math.min(percentage, 100)

  // Color based on usage
  const getColor = (pct: number) => {
    if (pct >= 90) return "text-red-600 dark:text-red-400"
    if (pct >= 70) return "text-amber-600 dark:text-amber-400"
    return "text-emerald-600 dark:text-emerald-400"
  }

  const getGradient = (pct: number) => {
    if (pct >= 90) return "from-red-500 via-red-400 to-rose-400"
    if (pct >= 70) return "from-amber-500 via-yellow-400 to-orange-400"
    return "from-emerald-500 via-green-400 to-teal-400"
  }

  const sizes = {
    sm: { gauge: 120, stroke: 8, text: "text-2xl", label: "text-xs" },
    md: { gauge: 160, stroke: 12, text: "text-4xl", label: "text-sm" },
    lg: { gauge: 200, stroke: 16, text: "text-5xl", label: "text-base" },
  }

  const config = sizes[size]
  const radius = (config.gauge - config.stroke) / 2
  const circumference = radius * Math.PI
  const strokeDashoffset = circumference - (clampedPercentage / 100) * circumference

  if (loading) {
    return (
      <Card className={className}>
        <CardHeader>
          <Skeleton className="h-5 w-32" />
        </CardHeader>
        <CardContent className="flex items-center justify-center">
          <Skeleton className={`rounded-full`} style={{ width: config.gauge, height: config.gauge }} />
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className={cn("group transition-all hover:shadow-lg", className)}>
      <CardHeader>
        <CardTitle className="text-base font-semibold tracking-tight">{title}</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col items-center gap-6">
        {/* Semi-circular gauge */}
        <div className="relative" style={{ width: config.gauge, height: config.gauge / 2 + 20 }}>
          <svg
            width={config.gauge}
            height={config.gauge / 2 + 20}
            className="overflow-visible"
          >
            {/* Background arc */}
            <path
              d={`M ${config.stroke / 2},${config.gauge / 2} A ${radius},${radius} 0 0,1 ${config.gauge - config.stroke / 2},${config.gauge / 2}`}
              fill="none"
              stroke="currentColor"
              strokeWidth={config.stroke}
              className="text-muted/20"
              strokeLinecap="round"
            />

            {/* Gradient definition */}
            <defs>
              <linearGradient id={`gauge-gradient-${title}`} x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" className={cn("transition-all", getGradient(clampedPercentage).split(' ')[0].replace('from-', 'text-'))} stopColor="currentColor" />
                <stop offset="50%" className={cn("transition-all", getGradient(clampedPercentage).split(' ')[1].replace('via-', 'text-'))} stopColor="currentColor" />
                <stop offset="100%" className={cn("transition-all", getGradient(clampedPercentage).split(' ')[2].replace('to-', 'text-'))} stopColor="currentColor" />
              </linearGradient>
            </defs>

            {/* Progress arc */}
            <path
              d={`M ${config.stroke / 2},${config.gauge / 2} A ${radius},${radius} 0 0,1 ${config.gauge - config.stroke / 2},${config.gauge / 2}`}
              fill="none"
              stroke={`url(#gauge-gradient-${title})`}
              strokeWidth={config.stroke}
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              strokeLinecap="round"
              className="transition-all duration-1000 ease-out"
              style={{ transformOrigin: 'center', transform: 'rotate(0deg)' }}
            />
          </svg>

          {/* Center text */}
          <div className="absolute inset-0 flex flex-col items-center justify-center pt-4">
            <div className={cn("font-bold tabular-nums transition-colors", config.text, getColor(clampedPercentage))}>
              {clampedPercentage.toFixed(0)}
              <span className="text-base">%</span>
            </div>
            <div className={cn("text-muted-foreground font-medium", config.label)}>
              사용률
            </div>
          </div>
        </div>

        {/* Amount details */}
        <div className="w-full space-y-2 text-sm">
          <div className="flex items-center justify-between">
            <span className="text-muted-foreground">사용금액</span>
            <span className="font-semibold tabular-nums">
              {spentAmount.toLocaleString()}원
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-muted-foreground">총 예산</span>
            <span className="font-semibold tabular-nums">
              {budgetAmount.toLocaleString()}원
            </span>
          </div>
          <div className="flex items-center justify-between pt-2 border-t">
            <span className="text-muted-foreground">잔액</span>
            <span className={cn("font-bold tabular-nums", getColor(clampedPercentage))}>
              {(budgetAmount - spentAmount).toLocaleString()}원
            </span>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

"use client"

import * as React from "react"
import { Card, CardContent, CardHeader, CardTitle, CardAction } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import { cn } from "@/lib/utils"
import { CheckCircle2, Clock, AlertCircle, ArrowRight } from "lucide-react"
import { formatDistanceToNow } from "date-fns"
import { ko } from "date-fns/locale"

export interface PendingApproval {
  id: string
  title: string
  requester: string
  amount: number
  category: string
  isUrgent: boolean
  createdAt: Date
}

interface ApprovalQueueProps {
  approvals: PendingApproval[]
  loading?: boolean
  onApprove?: (id: string) => void
  onViewAll?: () => void
  maxItems?: number
  sortBy?: "amount" | "urgent" | "date"
  className?: string
}

export function ApprovalQueue({
  approvals,
  loading,
  onApprove,
  onViewAll,
  maxItems = 5,
  sortBy = "urgent",
  className,
}: ApprovalQueueProps) {
  // Sort approvals
  const sortedApprovals = React.useMemo(() => {
    const sorted = [...approvals]

    switch (sortBy) {
      case "amount":
        return sorted.sort((a, b) => b.amount - a.amount)
      case "urgent":
        return sorted.sort((a, b) => {
          if (a.isUrgent === b.isUrgent) {
            return b.createdAt.getTime() - a.createdAt.getTime()
          }
          return a.isUrgent ? -1 : 1
        })
      case "date":
        return sorted.sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime())
      default:
        return sorted
    }
  }, [approvals, sortBy])

  const displayedApprovals = sortedApprovals.slice(0, maxItems)

  if (loading) {
    return (
      <Card className={className}>
        <CardHeader>
          <Skeleton className="h-5 w-32" />
        </CardHeader>
        <CardContent className="space-y-3">
          {[...Array(3)].map((_, i) => (
            <Skeleton key={i} className="h-20 w-full" />
          ))}
        </CardContent>
      </Card>
    )
  }

  if (displayedApprovals.length === 0) {
    return (
      <Card className={className}>
        <CardHeader>
          <CardTitle className="text-base font-semibold tracking-tight">
            승인 대기열
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <CheckCircle2 className="h-12 w-12 text-emerald-500/50 mb-3" />
            <div className="text-muted-foreground text-sm">
              승인 대기 중인 항목이 없습니다
            </div>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className={cn("group transition-all hover:shadow-lg", className)}>
      <CardHeader>
        <CardTitle className="text-base font-semibold tracking-tight">
          승인 대기열
        </CardTitle>
        <CardAction>
          <Badge variant="secondary" className="font-semibold">
            {approvals.length}건
          </Badge>
        </CardAction>
      </CardHeader>
      <CardContent className="space-y-3">
        {displayedApprovals.map((approval, index) => (
          <div
            key={approval.id}
            className={cn(
              "group/item relative p-4 rounded-lg border bg-card transition-all",
              "hover:shadow-md hover:border-primary/20",
              "animate-in fade-in slide-in-from-bottom-2"
            )}
            style={{ animationDelay: `${index * 50}ms` }}
          >
            {/* Urgent indicator */}
            {approval.isUrgent && (
              <div className="absolute -top-1 -right-1">
                <div className="relative">
                  <div className="h-3 w-3 rounded-full bg-red-500 animate-ping absolute" />
                  <div className="h-3 w-3 rounded-full bg-red-500 relative" />
                </div>
              </div>
            )}

            <div className="space-y-3">
              {/* Header */}
              <div className="flex items-start justify-between gap-2">
                <div className="flex-1 space-y-1">
                  <div className="flex items-center gap-2">
                    <h4 className="font-semibold text-sm line-clamp-1">
                      {approval.title}
                    </h4>
                    {approval.isUrgent && (
                      <Badge variant="destructive" className="text-xs h-5 px-1.5">
                        <AlertCircle className="h-3 w-3 mr-1" />
                        긴급
                      </Badge>
                    )}
                  </div>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <span>{approval.requester}</span>
                    <span>•</span>
                    <span>{approval.category}</span>
                  </div>
                </div>

                <div className="flex-shrink-0 text-right">
                  <div className="text-lg font-bold tabular-nums">
                    {approval.amount.toLocaleString()}
                  </div>
                  <div className="text-xs text-muted-foreground">원</div>
                </div>
              </div>

              {/* Footer */}
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <Clock className="h-3 w-3" />
                  <span>
                    {formatDistanceToNow(approval.createdAt, {
                      addSuffix: true,
                      locale: ko,
                    })}
                  </span>
                </div>

                {onApprove && (
                  <Button
                    onClick={() => onApprove(approval.id)}
                    size="sm"
                    variant="outline"
                    className="h-7 text-xs gap-1 opacity-0 group-hover/item:opacity-100 transition-opacity"
                  >
                    <CheckCircle2 className="h-3 w-3" />
                    빠른 승인
                  </Button>
                )}
              </div>
            </div>
          </div>
        ))}

        {/* View all button */}
        {approvals.length > maxItems && onViewAll && (
          <Button
            onClick={onViewAll}
            variant="ghost"
            className="w-full gap-2 text-sm font-medium"
          >
            전체 보기 ({approvals.length}건)
            <ArrowRight className="h-4 w-4" />
          </Button>
        )}
      </CardContent>
    </Card>
  )
}

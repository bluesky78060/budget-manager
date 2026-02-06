"use client"

import * as React from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Skeleton } from "@/components/ui/skeleton"
import { cn } from "@/lib/utils"
import {
  CheckCircle2,
  XCircle,
  Clock,
  DollarSign,
  FileText,
  TrendingUp,
} from "lucide-react"
import { formatDistanceToNow } from "date-fns"
import { ko } from "date-fns/locale"

type ActivityType =
  | "expense_created"
  | "expense_approved"
  | "expense_rejected"
  | "expense_paid"
  | "budget_created"
  | "budget_approved"

interface Activity {
  id: string
  type: ActivityType
  userId: string
  userName: string
  userAvatar?: string
  title: string
  description?: string
  amount?: number
  timestamp: Date
}

interface ActivityFeedProps {
  activities: Activity[]
  loading?: boolean
  maxItems?: number
  className?: string
}

const ACTIVITY_CONFIG: Record<ActivityType, {
  icon: React.ComponentType<{ className?: string }>
  color: string
  bgColor: string
  label: string
}> = {
  expense_created: {
    icon: FileText,
    color: "text-blue-600 dark:text-blue-400",
    bgColor: "bg-blue-100 dark:bg-blue-950",
    label: "지출 요청",
  },
  expense_approved: {
    icon: CheckCircle2,
    color: "text-emerald-600 dark:text-emerald-400",
    bgColor: "bg-emerald-100 dark:bg-emerald-950",
    label: "승인",
  },
  expense_rejected: {
    icon: XCircle,
    color: "text-red-600 dark:text-red-400",
    bgColor: "bg-red-100 dark:bg-red-950",
    label: "반려",
  },
  expense_paid: {
    icon: DollarSign,
    color: "text-purple-600 dark:text-purple-400",
    bgColor: "bg-purple-100 dark:bg-purple-950",
    label: "지급 완료",
  },
  budget_created: {
    icon: TrendingUp,
    color: "text-amber-600 dark:text-amber-400",
    bgColor: "bg-amber-100 dark:bg-amber-950",
    label: "예산 생성",
  },
  budget_approved: {
    icon: CheckCircle2,
    color: "text-emerald-600 dark:text-emerald-400",
    bgColor: "bg-emerald-100 dark:bg-emerald-950",
    label: "예산 승인",
  },
}

export function ActivityFeed({
  activities,
  loading,
  maxItems = 10,
  className
}: ActivityFeedProps) {
  const displayedActivities = activities.slice(0, maxItems)

  if (loading) {
    return (
      <Card className={className}>
        <CardHeader>
          <Skeleton className="h-5 w-32" />
        </CardHeader>
        <CardContent className="space-y-4">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="flex items-start gap-3">
              <Skeleton className="h-10 w-10 rounded-full" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-3 w-2/3" />
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    )
  }

  if (displayedActivities.length === 0) {
    return (
      <Card className={className}>
        <CardHeader>
          <CardTitle className="text-base font-semibold tracking-tight">최근 활동</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <Clock className="h-12 w-12 text-muted-foreground/50 mb-3" />
            <div className="text-muted-foreground text-sm">
              최근 활동이 없습니다
            </div>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className={cn("group transition-all hover:shadow-lg", className)}>
      <CardHeader>
        <CardTitle className="text-base font-semibold tracking-tight">최근 활동</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="relative">
          {/* Timeline line */}
          <div className="absolute left-5 top-3 bottom-3 w-px bg-border" />

          {/* Activity items */}
          <div className="space-y-4 max-h-[400px] overflow-y-auto pr-2 scrollbar-thin">
            {displayedActivities.map((activity, index) => {
              const config = ACTIVITY_CONFIG[activity.type]
              const Icon = config.icon
              const initials = activity.userName
                .split(' ')
                .map(n => n[0])
                .join('')
                .toUpperCase()
                .slice(0, 2)

              return (
                <div
                  key={activity.id}
                  className={cn(
                    "relative flex items-start gap-3 group/item",
                    "animate-in fade-in slide-in-from-left-2",
                  )}
                  style={{ animationDelay: `${index * 50}ms` }}
                >
                  {/* Avatar with icon */}
                  <div className="relative flex-shrink-0 z-10">
                    <Avatar size="default" className="ring-2 ring-background">
                      {activity.userAvatar ? (
                        <AvatarImage src={activity.userAvatar} />
                      ) : null}
                      <AvatarFallback className="text-xs font-semibold">
                        {initials}
                      </AvatarFallback>
                    </Avatar>
                    <div
                      className={cn(
                        "absolute -bottom-1 -right-1 h-5 w-5 rounded-full flex items-center justify-center ring-2 ring-background",
                        config.bgColor
                      )}
                    >
                      <Icon className={cn("h-3 w-3", config.color)} />
                    </div>
                  </div>

                  {/* Content */}
                  <div className="flex-1 space-y-1 pt-1">
                    <div className="flex items-start justify-between gap-2">
                      <div className="space-y-0.5">
                        <p className="text-sm">
                          <span className="font-semibold">{activity.userName}</span>
                          <span className="text-muted-foreground"> • {config.label}</span>
                        </p>
                        <p className="text-sm font-medium">{activity.title}</p>
                        {activity.description && (
                          <p className="text-xs text-muted-foreground">
                            {activity.description}
                          </p>
                        )}
                      </div>

                      {activity.amount && (
                        <div className="flex-shrink-0 text-right">
                          <div className="text-sm font-semibold tabular-nums">
                            {activity.amount.toLocaleString()}원
                          </div>
                        </div>
                      )}
                    </div>

                    <p className="text-xs text-muted-foreground">
                      {formatDistanceToNow(activity.timestamp, {
                        addSuffix: true,
                        locale: ko
                      })}
                    </p>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"
import type { ExpenseStatus } from "@/types"
import {
  Clock,
  CheckCircle2,
  XCircle,
  Banknote
} from "lucide-react"

interface ExpenseStatusBadgeProps {
  status: ExpenseStatus
  className?: string
}

const statusConfig: Record<ExpenseStatus, {
  label: string
  variant: "default" | "secondary" | "destructive" | "outline"
  className: string
  icon: React.ComponentType<{ className?: string }>
}> = {
  PENDING: {
    label: "검토대기",
    variant: "outline",
    className: "bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-200 dark:border-amber-700",
    icon: Clock,
  },
  APPROVED: {
    label: "승인",
    variant: "default",
    className: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-700",
    icon: CheckCircle2,
  },
  REJECTED: {
    label: "반려",
    variant: "destructive",
    className: "bg-rose-500/10 text-rose-700 dark:text-rose-400 border-rose-200 dark:border-rose-700",
    icon: XCircle,
  },
  PAID: {
    label: "지급완료",
    variant: "default",
    className: "bg-blue-500/10 text-blue-700 dark:text-blue-400 border-blue-200 dark:border-blue-700",
    icon: Banknote,
  },
}

export function ExpenseStatusBadge({ status, className }: ExpenseStatusBadgeProps) {
  const config = statusConfig[status]
  const Icon = config.icon

  return (
    <Badge
      variant={config.variant}
      className={cn(
        "gap-1.5 font-medium text-xs px-2.5 py-1 h-7",
        config.className,
        className
      )}
    >
      <Icon className="size-3.5" />
      {config.label}
    </Badge>
  )
}

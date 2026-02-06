import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"
import type { BudgetStatus } from "@/types"
import {
  FileEdit,
  Clock,
  CheckCircle2,
  XCircle
} from "lucide-react"

interface BudgetStatusBadgeProps {
  status: BudgetStatus
  className?: string
}

const statusConfig: Record<BudgetStatus, {
  label: string
  variant: "default" | "secondary" | "destructive" | "outline"
  className: string
  icon: React.ComponentType<{ className?: string }>
}> = {
  DRAFT: {
    label: "작성중",
    variant: "outline",
    className: "bg-slate-500/10 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700",
    icon: FileEdit,
  },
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
}

export function BudgetStatusBadge({ status, className }: BudgetStatusBadgeProps) {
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

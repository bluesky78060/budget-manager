import { Badge } from "@/components/ui/badge"
import { TrendingUp, TrendingDown } from "lucide-react"
import type { TransactionType } from "@/types"
import { cn } from "@/lib/utils"

interface TransactionTypeBadgeProps {
  type: TransactionType
  className?: string
}

export function TransactionTypeBadge({ type, className }: TransactionTypeBadgeProps) {
  const config = {
    INCOME: {
      label: "수입",
      className: "bg-blue-500/10 text-blue-700 dark:text-blue-400 border-blue-500/20 font-mono",
      icon: TrendingUp,
    },
    EXPENSE: {
      label: "지출",
      className: "bg-red-500/10 text-red-700 dark:text-red-400 border-red-500/20 font-mono",
      icon: TrendingDown,
    },
  }

  const { label, className: configClassName, icon: Icon } = config[type]

  return (
    <Badge variant="outline" className={cn(configClassName, className)}>
      <Icon className="size-3 mr-1" />
      {label}
    </Badge>
  )
}

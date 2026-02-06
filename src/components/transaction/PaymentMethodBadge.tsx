import { Badge } from "@/components/ui/badge"
import { Banknote, CreditCard, ArrowRightLeft } from "lucide-react"
import type { PaymentMethod } from "@/types"
import { cn } from "@/lib/utils"

interface PaymentMethodBadgeProps {
  method: PaymentMethod
  className?: string
}

export function PaymentMethodBadge({ method, className }: PaymentMethodBadgeProps) {
  const config = {
    CASH: {
      label: "현금",
      className: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/20 font-mono",
      icon: Banknote,
    },
    CARD: {
      label: "카드",
      className: "bg-purple-500/10 text-purple-700 dark:text-purple-400 border-purple-500/20 font-mono",
      icon: CreditCard,
    },
    TRANSFER: {
      label: "이체",
      className: "bg-orange-500/10 text-orange-700 dark:text-orange-400 border-orange-500/20 font-mono",
      icon: ArrowRightLeft,
    },
  }

  const { label, className: configClassName, icon: Icon } = config[method]

  return (
    <Badge variant="outline" className={cn(configClassName, className)}>
      <Icon className="size-3 mr-1" />
      {label}
    </Badge>
  )
}

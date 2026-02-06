"use client"

import * as React from "react"
import { cn } from "@/lib/utils"
import { AlertTriangle, AlertCircle, Clock, X } from "lucide-react"
import { Button } from "@/components/ui/button"

type AlertType = "error" | "warning" | "info"

export interface Alert {
  id: string
  type: AlertType
  title: string
  message: string
  action?: {
    label: string
    onClick: () => void
  }
}

interface AlertBannerProps {
  alerts: Alert[]
  onDismiss?: (id: string) => void
  className?: string
}

const ALERT_CONFIG: Record<AlertType, {
  icon: React.ComponentType<{ className?: string }>
  bgClass: string
  borderClass: string
  iconClass: string
  textClass: string
}> = {
  error: {
    icon: AlertCircle,
    bgClass: "bg-red-50 dark:bg-red-950/20",
    borderClass: "border-red-200 dark:border-red-900",
    iconClass: "text-red-600 dark:text-red-400",
    textClass: "text-red-900 dark:text-red-100",
  },
  warning: {
    icon: AlertTriangle,
    bgClass: "bg-amber-50 dark:bg-amber-950/20",
    borderClass: "border-amber-200 dark:border-amber-900",
    iconClass: "text-amber-600 dark:text-amber-400",
    textClass: "text-amber-900 dark:text-amber-100",
  },
  info: {
    icon: Clock,
    bgClass: "bg-blue-50 dark:bg-blue-950/20",
    borderClass: "border-blue-200 dark:border-blue-900",
    iconClass: "text-blue-600 dark:text-blue-400",
    textClass: "text-blue-900 dark:text-blue-100",
  },
}

export function AlertBanner({ alerts, onDismiss, className }: AlertBannerProps) {
  if (alerts.length === 0) return null

  return (
    <div className={cn("space-y-3", className)}>
      {alerts.map((alert) => {
        const config = ALERT_CONFIG[alert.type]
        const Icon = config.icon

        return (
          <div
            key={alert.id}
            className={cn(
              "relative flex items-start gap-3 rounded-xl border p-4 transition-all",
              "animate-in slide-in-from-top-2 fade-in duration-300",
              config.bgClass,
              config.borderClass
            )}
          >
            {/* Icon */}
            <div className="flex-shrink-0 pt-0.5">
              <Icon className={cn("h-5 w-5", config.iconClass)} />
            </div>

            {/* Content */}
            <div className="flex-1 space-y-1">
              <h3 className={cn("font-semibold text-sm", config.textClass)}>
                {alert.title}
              </h3>
              <p className={cn("text-sm opacity-90", config.textClass)}>
                {alert.message}
              </p>

              {alert.action && (
                <Button
                  onClick={alert.action.onClick}
                  size="sm"
                  variant="outline"
                  className={cn(
                    "mt-2 h-8 text-xs font-medium",
                    config.textClass
                  )}
                >
                  {alert.action.label}
                </Button>
              )}
            </div>

            {/* Dismiss button */}
            {onDismiss && (
              <button
                onClick={() => onDismiss(alert.id)}
                className={cn(
                  "flex-shrink-0 rounded-md p-1 transition-colors",
                  "hover:bg-black/5 dark:hover:bg-white/5",
                  config.iconClass
                )}
                aria-label="알림 닫기"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        )
      })}
    </div>
  )
}

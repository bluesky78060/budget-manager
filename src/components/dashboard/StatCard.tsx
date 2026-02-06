'use client';

import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { LucideIcon, TrendingUp, TrendingDown } from 'lucide-react';

interface StatCardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  trend?: {
    value: number;
    isPositive: boolean;
  };
  description?: string;
  variant?: 'default' | 'success' | 'warning' | 'danger' | 'info';
  className?: string;
}

export function StatCard({
  title,
  value,
  icon: Icon,
  trend,
  description,
  variant = 'default',
  className,
}: StatCardProps) {
  const variantStyles = {
    default: {
      bg: 'bg-gradient-to-br from-slate-50 to-slate-100/50 dark:from-slate-900/50 dark:to-slate-800/30',
      icon: 'bg-slate-500/10 text-slate-700 dark:text-slate-300',
      border: 'border-slate-200/50 dark:border-slate-700/50',
    },
    success: {
      bg: 'bg-gradient-to-br from-emerald-50 to-teal-50/30 dark:from-emerald-950/30 dark:to-teal-950/20',
      icon: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400',
      border: 'border-emerald-200/50 dark:border-emerald-800/50',
    },
    warning: {
      bg: 'bg-gradient-to-br from-amber-50 to-orange-50/30 dark:from-amber-950/30 dark:to-orange-950/20',
      icon: 'bg-amber-500/15 text-amber-700 dark:text-amber-400',
      border: 'border-amber-200/50 dark:border-amber-800/50',
    },
    danger: {
      bg: 'bg-gradient-to-br from-rose-50 to-red-50/30 dark:from-rose-950/30 dark:to-red-950/20',
      icon: 'bg-rose-500/15 text-rose-700 dark:text-rose-400',
      border: 'border-rose-200/50 dark:border-rose-800/50',
    },
    info: {
      bg: 'bg-gradient-to-br from-blue-50 to-indigo-50/30 dark:from-blue-950/30 dark:to-indigo-950/20',
      icon: 'bg-blue-500/15 text-blue-700 dark:text-blue-400',
      border: 'border-blue-200/50 dark:border-blue-800/50',
    },
  };

  const styles = variantStyles[variant];

  return (
    <Card
      className={cn(
        'relative overflow-hidden transition-all duration-300 hover:shadow-lg hover:scale-[1.02] hover:-translate-y-0.5',
        styles.bg,
        styles.border,
        className
      )}
    >
      <CardContent className="p-6">
        <div className="flex items-start justify-between">
          <div className="flex-1 space-y-3">
            {/* Title */}
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-medium text-muted-foreground tracking-tight">
                {title}
              </h3>
            </div>

            {/* Value */}
            <div className="space-y-1">
              <p className="text-3xl font-bold font-mono tracking-tight leading-none">
                {typeof value === 'number'
                  ? new Intl.NumberFormat('ko-KR').format(value)
                  : value}
              </p>
              {description && (
                <p className="text-xs text-muted-foreground/80">{description}</p>
              )}
            </div>

            {/* Trend */}
            {trend && (
              <div
                className={cn(
                  'inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-xs font-semibold',
                  trend.isPositive
                    ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400'
                    : 'bg-rose-500/10 text-rose-700 dark:text-rose-400'
                )}
              >
                {trend.isPositive ? (
                  <TrendingUp className="h-3 w-3" />
                ) : (
                  <TrendingDown className="h-3 w-3" />
                )}
                <span className="font-mono">
                  {trend.isPositive ? '+' : ''}
                  {trend.value.toFixed(1)}%
                </span>
              </div>
            )}
          </div>

          {/* Icon */}
          <div className={cn('rounded-xl p-3 ring-1 ring-black/5', styles.icon)}>
            <Icon className="h-6 w-6" strokeWidth={2} />
          </div>
        </div>

        {/* Ambient glow effect */}
        <div className="absolute -right-8 -top-8 h-32 w-32 rounded-full bg-current opacity-[0.03] blur-2xl" />
      </CardContent>
    </Card>
  );
}

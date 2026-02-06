'use client';

import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Maximize2, TrendingUp, TrendingDown } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ReportCardProps {
  title: string;
  description?: string;
  period?: string;
  value?: number | string;
  trend?: {
    value: number;
    isPositive: boolean;
    label: string;
  };
  children?: React.ReactNode;
  onExpand?: () => void;
  className?: string;
  variant?: 'default' | 'gradient' | 'bordered';
}

export function ReportCard({
  title,
  description,
  period,
  value,
  trend,
  children,
  onExpand,
  className,
  variant = 'default',
}: ReportCardProps) {
  const variantStyles = {
    default: 'border-2 hover:shadow-xl',
    gradient: 'border-2 bg-gradient-to-br from-violet-500/5 via-transparent to-indigo-500/5 hover:shadow-xl',
    bordered: 'border-2 border-primary/20 hover:border-primary/40 hover:shadow-xl',
  };

  return (
    <Card className={cn('overflow-hidden transition-all', variantStyles[variant], className)}>
      {/* Header */}
      <div className="border-b border-border bg-muted/30 p-6">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <h3 className="font-bold text-lg tracking-tight">{title}</h3>
            {description && (
              <p className="text-muted-foreground text-sm mt-1">{description}</p>
            )}
            {period && (
              <div className="inline-flex items-center gap-1.5 mt-3 rounded-md bg-background/60 border border-border/50 px-2.5 py-1 text-xs font-medium text-muted-foreground">
                <span>{period}</span>
              </div>
            )}
          </div>
          {onExpand && (
            <Button
              variant="ghost"
              size="icon"
              onClick={onExpand}
              className="h-8 w-8 shrink-0 ml-3"
            >
              <Maximize2 className="h-4 w-4" />
            </Button>
          )}
        </div>

        {/* Key Metrics */}
        {(value !== undefined || trend) && (
          <div className="mt-4 flex items-end justify-between">
            {value !== undefined && (
              <div>
                <div className="text-muted-foreground text-xs font-medium uppercase tracking-wider mb-1">
                  주요 지표
                </div>
                <div className="font-mono text-2xl font-bold">
                  {typeof value === 'number'
                    ? new Intl.NumberFormat('ko-KR', {
                        style: 'currency',
                        currency: 'KRW',
                        notation: 'compact',
                        maximumFractionDigits: 1,
                      }).format(value)
                    : value}
                </div>
              </div>
            )}
            {trend && (
              <div
                className={cn(
                  'flex items-center gap-1.5 rounded-lg px-3 py-1.5',
                  trend.isPositive
                    ? 'bg-emerald-500/10 text-emerald-600'
                    : 'bg-rose-500/10 text-rose-600'
                )}
              >
                {trend.isPositive ? (
                  <TrendingUp className="h-4 w-4" />
                ) : (
                  <TrendingDown className="h-4 w-4" />
                )}
                <span className="font-mono text-sm font-bold">
                  {trend.isPositive ? '+' : ''}
                  {trend.value.toFixed(1)}%
                </span>
                {trend.label && (
                  <span className="text-xs font-medium opacity-80 ml-1">{trend.label}</span>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Content */}
      {children && <div className="p-6">{children}</div>}
    </Card>
  );
}

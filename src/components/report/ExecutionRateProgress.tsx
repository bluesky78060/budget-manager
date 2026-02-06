'use client';

import { cn } from '@/lib/utils';
import { TrendingUp, TrendingDown, AlertTriangle } from 'lucide-react';

interface ExecutionRateProgressProps {
  budgeted: number;
  actual: number;
  categoryName?: string;
  showLabel?: boolean;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export function ExecutionRateProgress({
  budgeted,
  actual,
  categoryName,
  showLabel = true,
  size = 'md',
  className,
}: ExecutionRateProgressProps) {
  const rate = budgeted > 0 ? (actual / budgeted) * 100 : 0;
  const isOver = rate > 100;
  const isWarning = rate > 80 && rate <= 100;
  const isHealthy = rate <= 80;

  const getColor = () => {
    if (isOver) return 'bg-gradient-to-r from-rose-500 to-red-600';
    if (isWarning) return 'bg-gradient-to-r from-amber-500 to-orange-500';
    return 'bg-gradient-to-r from-emerald-500 to-teal-600';
  };

  const getTextColor = () => {
    if (isOver) return 'text-rose-600';
    if (isWarning) return 'text-amber-600';
    return 'text-emerald-600';
  };

  const getIcon = () => {
    if (isOver) return <AlertTriangle className="h-3.5 w-3.5" />;
    if (isWarning) return <TrendingUp className="h-3.5 w-3.5" />;
    return <TrendingDown className="h-3.5 w-3.5" />;
  };

  const heights = {
    sm: 'h-1.5',
    md: 'h-2',
    lg: 'h-2.5',
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('ko-KR', {
      style: 'currency',
      currency: 'KRW',
      notation: 'compact',
      maximumFractionDigits: 1,
    }).format(amount);
  };

  return (
    <div className={cn('space-y-2', className)}>
      {showLabel && categoryName && (
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium text-foreground/80">{categoryName}</span>
          <div className={cn('flex items-center gap-1.5 font-mono text-xs font-bold', getTextColor())}>
            {getIcon()}
            <span>{rate.toFixed(1)}%</span>
          </div>
        </div>
      )}

      {/* Progress Bar */}
      <div className="relative overflow-hidden rounded-full bg-muted/50 shadow-inner">
        <div
          className={cn(
            'relative transition-all duration-700 ease-out',
            heights[size],
            getColor()
          )}
          style={{
            width: `${Math.min(rate, 100)}%`,
          }}
        >
          {/* Shimmer Effect */}
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent animate-shimmer" />
        </div>

        {/* Over 100% Extension */}
        {isOver && (
          <div
            className="absolute top-0 left-0 h-full bg-red-600/30 animate-pulse"
            style={{
              width: '100%',
            }}
          />
        )}
      </div>

      {/* Amount Details */}
      {showLabel && (
        <div className="flex items-center justify-between text-xs">
          <span className="text-muted-foreground font-medium">
            {formatCurrency(actual)} / {formatCurrency(budgeted)}
          </span>
          <span className={cn('font-mono font-bold', getTextColor())}>
            {isOver ? '+' : ''}
            {formatCurrency(actual - budgeted)}
          </span>
        </div>
      )}
    </div>
  );
}

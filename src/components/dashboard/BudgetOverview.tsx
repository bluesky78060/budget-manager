'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { Wallet, TrendingUp, AlertTriangle } from 'lucide-react';

interface BudgetOverviewProps {
  totalBudget: number;
  usedBudget: number;
  remainingBudget: number;
  executionRate: number;
  className?: string;
}

export function BudgetOverview({
  totalBudget,
  usedBudget,
  remainingBudget,
  executionRate,
  className,
}: BudgetOverviewProps) {
  const isOverBudget = executionRate > 100;
  const isWarning = executionRate > 80 && executionRate <= 100;
  const isHealthy = executionRate <= 80;

  const getStatusColor = () => {
    if (isOverBudget) return 'text-rose-600 dark:text-rose-400';
    if (isWarning) return 'text-amber-600 dark:text-amber-400';
    return 'text-emerald-600 dark:text-emerald-400';
  };

  const getProgressColor = () => {
    if (isOverBudget) return 'bg-gradient-to-r from-rose-500 to-red-600';
    if (isWarning) return 'bg-gradient-to-r from-amber-500 to-orange-500';
    return 'bg-gradient-to-r from-emerald-500 to-teal-600';
  };

  const getStatusIcon = () => {
    if (isOverBudget) return <AlertTriangle className="h-4 w-4" />;
    if (isWarning) return <TrendingUp className="h-4 w-4" />;
    return <Wallet className="h-4 w-4" />;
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
    <Card className={cn('overflow-hidden', className)}>
      <CardHeader className="border-b bg-gradient-to-r from-slate-50/50 to-transparent dark:from-slate-900/50">
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2 text-lg">
            <Wallet className="h-5 w-5 text-muted-foreground" />
            예산 실행 현황
          </CardTitle>
          <div className={cn('flex items-center gap-1.5 font-mono text-sm font-bold', getStatusColor())}>
            {getStatusIcon()}
            <span>{executionRate.toFixed(1)}%</span>
          </div>
        </div>
      </CardHeader>

      <CardContent className="p-6 space-y-6">
        {/* Progress Bar */}
        <div className="space-y-3">
          <div className="relative h-4 overflow-hidden rounded-full bg-muted/50 shadow-inner ring-1 ring-black/5">
            <div
              className={cn(
                'relative h-full transition-all duration-1000 ease-out',
                getProgressColor()
              )}
              style={{
                width: `${Math.min(executionRate, 100)}%`,
              }}
            >
              {/* Shimmer effect */}
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent animate-shimmer" />
            </div>

            {/* Over-budget indicator */}
            {isOverBudget && (
              <div className="absolute inset-0 bg-red-600/20 animate-pulse" />
            )}
          </div>

          {/* Budget Details */}
          <div className="grid grid-cols-3 gap-4 text-sm">
            <div className="space-y-1">
              <p className="text-xs text-muted-foreground font-medium">총 예산</p>
              <p className="font-mono font-semibold text-base">
                {formatCurrency(totalBudget)}
              </p>
            </div>
            <div className="space-y-1">
              <p className="text-xs text-muted-foreground font-medium">사용 예산</p>
              <p className="font-mono font-semibold text-base">
                {formatCurrency(usedBudget)}
              </p>
            </div>
            <div className="space-y-1">
              <p className="text-xs text-muted-foreground font-medium">잔여 예산</p>
              <p className={cn('font-mono font-semibold text-base', getStatusColor())}>
                {formatCurrency(remainingBudget)}
              </p>
            </div>
          </div>
        </div>

        {/* Status Messages */}
        <div
          className={cn(
            'rounded-lg p-4 text-sm',
            isOverBudget && 'bg-rose-50 dark:bg-rose-950/20 text-rose-900 dark:text-rose-200',
            isWarning && 'bg-amber-50 dark:bg-amber-950/20 text-amber-900 dark:text-amber-200',
            isHealthy && 'bg-emerald-50 dark:bg-emerald-950/20 text-emerald-900 dark:text-emerald-200'
          )}
        >
          <div className="flex items-start gap-3">
            <div className="mt-0.5">{getStatusIcon()}</div>
            <div className="flex-1">
              {isOverBudget && (
                <p className="font-medium">
                  예산을 초과했습니다. 지출 검토가 필요합니다.
                </p>
              )}
              {isWarning && (
                <p className="font-medium">
                  예산의 {executionRate.toFixed(0)}%를 사용했습니다. 주의가 필요합니다.
                </p>
              )}
              {isHealthy && (
                <p className="font-medium">
                  예산이 건강하게 집행되고 있습니다.
                </p>
              )}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { Receipt, ArrowRight, AlertCircle, CheckCircle2, Clock, XCircle } from 'lucide-react';
import Link from 'next/link';
import { format } from 'date-fns';
import { ko } from 'date-fns/locale';

interface Expense {
  id: string;
  title: string;
  amount: number;
  status: 'PENDING' | 'APPROVED' | 'REJECTED' | 'PAID';
  isUrgent: boolean;
  category: {
    name: string;
  };
  requester: {
    name: string;
  };
  createdAt: Date;
}

interface RecentExpensesProps {
  expenses: Expense[];
  className?: string;
}

const statusConfig = {
  PENDING: {
    label: '대기중',
    icon: Clock,
    variant: 'outline' as const,
    className: 'border-amber-500/50 text-amber-700 dark:text-amber-400',
  },
  APPROVED: {
    label: '승인됨',
    icon: CheckCircle2,
    variant: 'outline' as const,
    className: 'border-emerald-500/50 text-emerald-700 dark:text-emerald-400',
  },
  REJECTED: {
    label: '거절됨',
    icon: XCircle,
    variant: 'outline' as const,
    className: 'border-rose-500/50 text-rose-700 dark:text-rose-400',
  },
  PAID: {
    label: '지급완료',
    icon: CheckCircle2,
    variant: 'outline' as const,
    className: 'border-blue-500/50 text-blue-700 dark:text-blue-400',
  },
};

export function RecentExpenses({ expenses, className }: RecentExpensesProps) {
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('ko-KR', {
      style: 'currency',
      currency: 'KRW',
      notation: 'compact',
      maximumFractionDigits: 1,
    }).format(amount);
  };

  return (
    <Card className={className}>
      <CardHeader className="border-b bg-gradient-to-r from-slate-50/50 to-transparent dark:from-slate-900/50">
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2 text-lg">
            <Receipt className="h-5 w-5 text-muted-foreground" />
            최근 지출 요청
          </CardTitle>
          <Link href="/expenses">
            <Button variant="ghost" size="sm" className="gap-1.5 text-xs">
              전체 보기
              <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </Link>
        </div>
      </CardHeader>

      <CardContent className="p-0">
        {expenses.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <Receipt className="h-12 w-12 text-muted-foreground/30 mb-3" />
            <p className="text-sm text-muted-foreground">최근 지출 요청이 없습니다</p>
          </div>
        ) : (
          <div className="divide-y">
            {expenses.map((expense, index) => {
              const config = statusConfig[expense.status];
              const StatusIcon = config.icon;

              return (
                <Link
                  key={expense.id}
                  href={`/expenses/${expense.id}`}
                  className={cn(
                    'block p-4 transition-colors hover:bg-muted/50',
                    index === 0 && 'bg-muted/20'
                  )}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1 min-w-0 space-y-2">
                      <div className="flex items-start gap-2">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <h4 className="font-semibold text-sm truncate">
                              {expense.title}
                            </h4>
                            {expense.isUrgent && (
                              <Badge
                                variant="destructive"
                                className="gap-1 text-xs px-1.5 py-0 h-5"
                              >
                                <AlertCircle className="h-3 w-3" />
                                긴급
                              </Badge>
                            )}
                          </div>
                          <div className="flex items-center gap-2 text-xs text-muted-foreground">
                            <span>{expense.category.name}</span>
                            <span>•</span>
                            <span>{expense.requester.name}</span>
                            <span>•</span>
                            <span>
                              {format(new Date(expense.createdAt), 'M월 d일', {
                                locale: ko,
                              })}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center justify-between">
                        <Badge variant={config.variant} className={cn('gap-1.5', config.className)}>
                          <StatusIcon className="h-3 w-3" />
                          {config.label}
                        </Badge>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <p className="font-mono font-bold text-base">
                        {formatCurrency(expense.amount)}
                      </p>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

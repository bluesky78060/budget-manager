'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { ArrowDownCircle, ArrowUpCircle, ArrowRight, Wallet } from 'lucide-react';
import Link from 'next/link';
import { format } from 'date-fns';
import { ko } from 'date-fns/locale';

interface Transaction {
  id: string;
  description: string;
  amount: number;
  type: 'INCOME' | 'EXPENSE';
  balance: number;
  category?: {
    name: string;
  };
  date: Date;
}

interface RecentTransactionsProps {
  transactions: Transaction[];
  currentBalance: number;
  className?: string;
}

export function RecentTransactions({
  transactions,
  currentBalance,
  className,
}: RecentTransactionsProps) {
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('ko-KR', {
      style: 'currency',
      currency: 'KRW',
    }).format(amount);
  };

  const formatCompactCurrency = (amount: number) => {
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
            <Wallet className="h-5 w-5 text-muted-foreground" />
            최근 출납 기록
          </CardTitle>
          <Link href="/cashbook">
            <Button variant="ghost" size="sm" className="gap-1.5 text-xs">
              전체 보기
              <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </Link>
        </div>

        {/* Current Balance Display */}
        <div className="mt-4 rounded-lg bg-gradient-to-br from-blue-50 to-indigo-50/50 dark:from-blue-950/30 dark:to-indigo-950/20 p-4 border border-blue-200/50 dark:border-blue-800/50">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-muted-foreground font-medium mb-1">현재 잔액</p>
              <p className="text-2xl font-bold font-mono tracking-tight">
                {formatCurrency(currentBalance)}
              </p>
            </div>
            <div className="rounded-full bg-blue-500/10 p-3">
              <Wallet className="h-6 w-6 text-blue-600 dark:text-blue-400" />
            </div>
          </div>
        </div>
      </CardHeader>

      <CardContent className="p-0">
        {transactions.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <Wallet className="h-12 w-12 text-muted-foreground/30 mb-3" />
            <p className="text-sm text-muted-foreground">최근 출납 기록이 없습니다</p>
          </div>
        ) : (
          <div className="divide-y">
            {transactions.map((transaction, index) => {
              const isIncome = transaction.type === 'INCOME';

              return (
                <Link
                  key={transaction.id}
                  href={`/cashbook/${transaction.id}`}
                  className={cn(
                    'block p-4 transition-colors hover:bg-muted/50',
                    index === 0 && 'bg-muted/20'
                  )}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3 flex-1 min-w-0">
                      {/* Icon */}
                      <div
                        className={cn(
                          'rounded-lg p-2 mt-0.5',
                          isIncome
                            ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                            : 'bg-rose-500/10 text-rose-600 dark:text-rose-400'
                        )}
                      >
                        {isIncome ? (
                          <ArrowDownCircle className="h-4 w-4" />
                        ) : (
                          <ArrowUpCircle className="h-4 w-4" />
                        )}
                      </div>

                      {/* Details */}
                      <div className="flex-1 min-w-0 space-y-1">
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex-1 min-w-0">
                            <h4 className="font-semibold text-sm truncate">
                              {transaction.description}
                            </h4>
                            <div className="flex items-center gap-2 text-xs text-muted-foreground mt-1">
                              {transaction.category && (
                                <>
                                  <span>{transaction.category.name}</span>
                                  <span>•</span>
                                </>
                              )}
                              <span>
                                {format(new Date(transaction.date), 'M월 d일', {
                                  locale: ko,
                                })}
                              </span>
                            </div>
                          </div>
                        </div>

                        {/* Amount and Balance */}
                        <div className="flex items-center justify-between text-xs">
                          <span
                            className={cn(
                              'font-mono font-bold text-sm',
                              isIncome
                                ? 'text-emerald-600 dark:text-emerald-400'
                                : 'text-rose-600 dark:text-rose-400'
                            )}
                          >
                            {isIncome ? '+' : '-'} {formatCompactCurrency(transaction.amount)}
                          </span>
                          <span className="text-muted-foreground font-mono">
                            잔액 {formatCompactCurrency(transaction.balance)}
                          </span>
                        </div>
                      </div>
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

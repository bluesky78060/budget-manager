'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { CheckSquare, AlertCircle, ArrowRight } from 'lucide-react';
import Link from 'next/link';

interface PendingApprovalsProps {
  count: number;
  urgentCount?: number;
  className?: string;
}

export function PendingApprovals({
  count,
  urgentCount = 0,
  className,
}: PendingApprovalsProps) {
  const hasUrgent = urgentCount > 0;

  return (
    <Card
      className={cn(
        'overflow-hidden transition-all',
        hasUrgent && 'ring-2 ring-amber-500/20 dark:ring-amber-500/30',
        className
      )}
    >
      <CardHeader className="border-b bg-gradient-to-r from-slate-50/50 to-transparent dark:from-slate-900/50">
        <CardTitle className="flex items-center gap-2 text-lg">
          <CheckSquare className="h-5 w-5 text-muted-foreground" />
          승인 대기
        </CardTitle>
      </CardHeader>

      <CardContent className="p-6">
        {count === 0 ? (
          <div className="flex flex-col items-center justify-center py-8 text-center">
            <div className="rounded-full bg-emerald-500/10 p-4 mb-4">
              <CheckSquare className="h-8 w-8 text-emerald-600 dark:text-emerald-400" />
            </div>
            <h3 className="font-semibold text-base mb-1">모두 처리되었습니다</h3>
            <p className="text-sm text-muted-foreground">
              승인 대기 중인 요청이 없습니다
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Count Display */}
            <div className="text-center space-y-3">
              <div
                className={cn(
                  'inline-flex items-center justify-center rounded-2xl p-6',
                  hasUrgent
                    ? 'bg-gradient-to-br from-amber-50 to-orange-50/50 dark:from-amber-950/30 dark:to-orange-950/20'
                    : 'bg-gradient-to-br from-blue-50 to-indigo-50/50 dark:from-blue-950/30 dark:to-indigo-950/20'
                )}
              >
                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground font-medium">
                    대기중인 요청
                  </p>
                  <p
                    className={cn(
                      'text-5xl font-bold font-mono tracking-tight',
                      hasUrgent
                        ? 'text-amber-600 dark:text-amber-400'
                        : 'text-blue-600 dark:text-blue-400'
                    )}
                  >
                    {count}
                  </p>
                </div>
              </div>

              {/* Urgent Alert */}
              {hasUrgent && (
                <div className="rounded-lg bg-amber-50 dark:bg-amber-950/20 border border-amber-200/50 dark:border-amber-800/50 p-4">
                  <div className="flex items-center gap-3">
                    <div className="rounded-full bg-amber-500/10 p-2">
                      <AlertCircle className="h-5 w-5 text-amber-600 dark:text-amber-400" />
                    </div>
                    <div className="flex-1 text-left">
                      <p className="text-sm font-semibold text-amber-900 dark:text-amber-200">
                        긴급 요청 {urgentCount}건
                      </p>
                      <p className="text-xs text-amber-700 dark:text-amber-300">
                        빠른 처리가 필요합니다
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Action Button */}
            <Link href="/approvals" className="block">
              <Button
                className={cn(
                  'w-full gap-2 font-semibold',
                  hasUrgent && 'bg-amber-600 hover:bg-amber-700 dark:bg-amber-500 dark:hover:bg-amber-600'
                )}
                size="lg"
              >
                승인하러 가기
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>
        )}
      </CardContent>

      {/* Ambient glow for urgent items */}
      {hasUrgent && (
        <div className="absolute -right-8 -bottom-8 h-32 w-32 rounded-full bg-amber-500 opacity-[0.05] blur-3xl animate-pulse" />
      )}
    </Card>
  );
}

'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import {
  PlusCircle,
  Receipt,
  Wallet,
  BarChart3,
  Zap,
} from 'lucide-react';
import Link from 'next/link';

interface QuickAction {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  variant: 'default' | 'success' | 'info' | 'warning';
}

const actions: QuickAction[] = [
  {
    label: '지출 요청',
    href: '/expenses/new',
    icon: Receipt,
    variant: 'default',
  },
  {
    label: '출납 기록',
    href: '/cashbook/new',
    icon: Wallet,
    variant: 'success',
  },
  {
    label: '예산 관리',
    href: '/budget',
    icon: PlusCircle,
    variant: 'info',
  },
  {
    label: '보고서',
    href: '/reports',
    icon: BarChart3,
    variant: 'warning',
  },
];

const variantStyles = {
  default: {
    bg: 'bg-gradient-to-br from-slate-50 to-slate-100/50 dark:from-slate-900/50 dark:to-slate-800/30 hover:from-slate-100 hover:to-slate-200/50 dark:hover:from-slate-800/50 dark:hover:to-slate-700/30',
    icon: 'bg-slate-500/10 text-slate-700 dark:text-slate-300',
    border: 'border-slate-200/50 dark:border-slate-700/50 hover:border-slate-300 dark:hover:border-slate-600',
  },
  success: {
    bg: 'bg-gradient-to-br from-emerald-50 to-teal-50/50 dark:from-emerald-950/30 dark:to-teal-950/20 hover:from-emerald-100 hover:to-teal-100/50 dark:hover:from-emerald-900/30 dark:hover:to-teal-900/20',
    icon: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400',
    border: 'border-emerald-200/50 dark:border-emerald-800/50 hover:border-emerald-300 dark:hover:border-emerald-700',
  },
  info: {
    bg: 'bg-gradient-to-br from-blue-50 to-indigo-50/50 dark:from-blue-950/30 dark:to-indigo-950/20 hover:from-blue-100 hover:to-indigo-100/50 dark:hover:from-blue-900/30 dark:hover:to-indigo-900/20',
    icon: 'bg-blue-500/15 text-blue-700 dark:text-blue-400',
    border: 'border-blue-200/50 dark:border-blue-800/50 hover:border-blue-300 dark:hover:border-blue-700',
  },
  warning: {
    bg: 'bg-gradient-to-br from-amber-50 to-orange-50/50 dark:from-amber-950/30 dark:to-orange-950/20 hover:from-amber-100 hover:to-orange-100/50 dark:hover:from-amber-900/30 dark:hover:to-orange-900/20',
    icon: 'bg-amber-500/15 text-amber-700 dark:text-amber-400',
    border: 'border-amber-200/50 dark:border-amber-800/50 hover:border-amber-300 dark:hover:border-amber-700',
  },
};

interface QuickActionsProps {
  className?: string;
}

export function QuickActions({ className }: QuickActionsProps) {
  return (
    <Card className={className}>
      <CardHeader className="border-b bg-gradient-to-r from-slate-50/50 to-transparent dark:from-slate-900/50">
        <CardTitle className="flex items-center gap-2 text-lg">
          <Zap className="h-5 w-5 text-muted-foreground" />
          빠른 작업
        </CardTitle>
      </CardHeader>

      <CardContent className="p-4">
        <div className="grid grid-cols-2 gap-3">
          {actions.map((action) => {
            const Icon = action.icon;
            const styles = variantStyles[action.variant];

            return (
              <Link key={action.href} href={action.href}>
                <button
                  className={cn(
                    'w-full rounded-xl border-2 p-4 transition-all duration-200',
                    'hover:scale-[1.02] hover:shadow-md',
                    'focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2',
                    styles.bg,
                    styles.border
                  )}
                >
                  <div className="flex flex-col items-center gap-3 text-center">
                    <div className={cn('rounded-xl p-3 ring-1 ring-black/5', styles.icon)}>
                      <Icon className="h-6 w-6" strokeWidth={2} />
                    </div>
                    <span className="font-semibold text-sm">{action.label}</span>
                  </div>
                </button>
              </Link>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}

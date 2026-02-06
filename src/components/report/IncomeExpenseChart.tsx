'use client';

import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import { Card } from '@/components/ui/card';
import type { IncomeExpenseData } from '@/hooks/useReports';
import { Skeleton } from '@/components/ui/skeleton';
import { TrendingUp, TrendingDown } from 'lucide-react';

interface IncomeExpenseChartProps {
  data: IncomeExpenseData[];
  loading?: boolean;
}

interface TooltipProps {
  active?: boolean;
  payload?: Array<{ payload: IncomeExpenseData }>;
}

function CustomTooltip({ active, payload }: TooltipProps) {
  if (!active || !payload || !payload.length) return null;

  const data = payload[0].payload;
  const isProfit = data.net >= 0;

  return (
    <div className="rounded-xl border border-border bg-card/95 p-4 shadow-2xl backdrop-blur-sm">
      <h4 className="font-semibold text-sm mb-3 border-b border-border/50 pb-2">
        {data.month}
      </h4>
      <div className="space-y-2 text-xs">
        <div className="flex items-center justify-between gap-6">
          <div className="flex items-center gap-2">
            <div className="h-2 w-2 rounded-full bg-chart-2" />
            <span className="text-muted-foreground font-medium">수입</span>
          </div>
          <span className="font-mono font-bold text-chart-2">
            {new Intl.NumberFormat('ko-KR', {
              style: 'currency',
              currency: 'KRW',
            }).format(data.income)}
          </span>
        </div>
        <div className="flex items-center justify-between gap-6">
          <div className="flex items-center gap-2">
            <div className="h-2 w-2 rounded-full bg-chart-1" />
            <span className="text-muted-foreground font-medium">지출</span>
          </div>
          <span className="font-mono font-bold text-chart-1">
            {new Intl.NumberFormat('ko-KR', {
              style: 'currency',
              currency: 'KRW',
            }).format(data.expense)}
          </span>
        </div>
        <div className="flex items-center justify-between gap-6 border-t border-border/50 pt-2">
          <div className="flex items-center gap-2">
            {isProfit ? (
              <TrendingUp className="h-3 w-3 text-emerald-600" />
            ) : (
              <TrendingDown className="h-3 w-3 text-rose-600" />
            )}
            <span className="text-muted-foreground font-medium">순잔액</span>
          </div>
          <span
            className={`font-mono font-bold ${
              isProfit ? 'text-emerald-600' : 'text-rose-600'
            }`}
          >
            {isProfit ? '+' : ''}
            {new Intl.NumberFormat('ko-KR', {
              style: 'currency',
              currency: 'KRW',
            }).format(data.net)}
          </span>
        </div>
      </div>
    </div>
  );
}

export function IncomeExpenseChart({ data, loading }: IncomeExpenseChartProps) {
  if (loading) {
    return (
      <Card className="p-6">
        <Skeleton className="h-80 w-full" />
      </Card>
    );
  }

  if (!data || data.length === 0) {
    return (
      <Card className="flex items-center justify-center p-12">
        <div className="text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-muted">
            <svg
              className="h-8 w-8 text-muted-foreground"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M7 12l3-3 3 3 4-4M8 21l4-4 4 4M3 4h18M4 4h16v12a1 1 0 01-1 1H5a1 1 0 01-1-1V4z"
              />
            </svg>
          </div>
          <p className="text-muted-foreground text-sm font-medium">수입/지출 데이터가 없습니다</p>
          <p className="text-muted-foreground/60 text-xs mt-1">선택한 기간의 데이터를 확인해주세요</p>
        </div>
      </Card>
    );
  }

  return (
    <Card className="overflow-hidden border-2 transition-all hover:shadow-xl">
      <div className="border-b border-border bg-muted/30 p-6">
        <h3 className="font-bold text-lg tracking-tight">수입/지출 추이</h3>
        <p className="text-muted-foreground text-sm mt-1">월별 수입과 지출 흐름 분석</p>
      </div>

      <div className="p-6">
        <ResponsiveContainer width="100%" height={350}>
          <AreaChart data={data} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id="colorIncome" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="hsl(var(--chart-2))" stopOpacity={0.3} />
                <stop offset="95%" stopColor="hsl(var(--chart-2))" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="colorExpense" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="hsl(var(--chart-1))" stopOpacity={0.3} />
                <stop offset="95%" stopColor="hsl(var(--chart-1))" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid
              strokeDasharray="3 3"
              stroke="hsl(var(--border))"
              opacity={0.3}
              vertical={false}
            />
            <XAxis
              dataKey="month"
              tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }}
              stroke="hsl(var(--border))"
            />
            <YAxis
              tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }}
              stroke="hsl(var(--border))"
              tickFormatter={(value) =>
                new Intl.NumberFormat('ko-KR', {
                  notation: 'compact',
                  compactDisplay: 'short',
                }).format(value)
              }
            />
            <Tooltip content={<CustomTooltip />} />
            <Legend
              wrapperStyle={{
                paddingTop: '20px',
                fontSize: '13px',
                fontWeight: 500,
              }}
              iconType="circle"
            />
            <Area
              type="monotone"
              dataKey="income"
              name="수입"
              stroke="hsl(var(--chart-2))"
              strokeWidth={3}
              fill="url(#colorIncome)"
              dot={{ fill: 'hsl(var(--chart-2))', r: 4 }}
              activeDot={{ r: 6, strokeWidth: 2, stroke: 'hsl(var(--background))' }}
            />
            <Area
              type="monotone"
              dataKey="expense"
              name="지출"
              stroke="hsl(var(--chart-1))"
              strokeWidth={3}
              fill="url(#colorExpense)"
              dot={{ fill: 'hsl(var(--chart-1))', r: 4 }}
              activeDot={{ r: 6, strokeWidth: 2, stroke: 'hsl(var(--background))' }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
}

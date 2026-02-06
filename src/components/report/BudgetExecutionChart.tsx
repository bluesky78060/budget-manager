'use client';

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  Cell,
} from 'recharts';
import { Card } from '@/components/ui/card';
import type { BudgetExecutionData } from '@/hooks/useReports';
import { Skeleton } from '@/components/ui/skeleton';

interface BudgetExecutionChartProps {
  data: BudgetExecutionData[];
  loading?: boolean;
}

const COLORS = {
  budget: 'hsl(var(--chart-1))',
  actual: 'hsl(var(--chart-2))',
  over: 'hsl(var(--destructive))',
};

interface TooltipProps {
  active?: boolean;
  payload?: Array<{ payload: BudgetExecutionData }>;
}

function CustomTooltip({ active, payload }: TooltipProps) {
  if (!active || !payload || !payload.length) return null;

  const data = payload[0].payload;
  const isOver = data.actual > data.budgeted;

  return (
    <div className="rounded-xl border border-border bg-card/95 p-4 shadow-2xl backdrop-blur-sm">
      <h4 className="font-semibold text-sm mb-3 border-b border-border/50 pb-2">
        {data.categoryName}
      </h4>
      <div className="space-y-2 text-xs">
        <div className="flex items-center justify-between gap-6">
          <span className="text-muted-foreground font-medium">예산</span>
          <span className="font-mono font-bold text-chart-1">
            {new Intl.NumberFormat('ko-KR', {
              style: 'currency',
              currency: 'KRW',
            }).format(data.budgeted)}
          </span>
        </div>
        <div className="flex items-center justify-between gap-6">
          <span className="text-muted-foreground font-medium">실제</span>
          <span
            className={`font-mono font-bold ${
              isOver ? 'text-destructive' : 'text-chart-2'
            }`}
          >
            {new Intl.NumberFormat('ko-KR', {
              style: 'currency',
              currency: 'KRW',
            }).format(data.actual)}
          </span>
        </div>
        <div className="flex items-center justify-between gap-6 border-t border-border/50 pt-2">
          <span className="text-muted-foreground font-medium">집행률</span>
          <span
            className={`font-mono font-bold ${
              isOver
                ? 'text-destructive'
                : data.executionRate > 80
                  ? 'text-amber-600'
                  : 'text-emerald-600'
            }`}
          >
            {data.executionRate.toFixed(1)}%
          </span>
        </div>
      </div>
    </div>
  );
}

export function BudgetExecutionChart({ data, loading }: BudgetExecutionChartProps) {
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
                d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
              />
            </svg>
          </div>
          <p className="text-muted-foreground text-sm font-medium">예산 집행 데이터가 없습니다</p>
          <p className="text-muted-foreground/60 text-xs mt-1">선택한 기간의 데이터를 확인해주세요</p>
        </div>
      </Card>
    );
  }

  return (
    <Card className="overflow-hidden border-2 transition-all hover:shadow-xl">
      <div className="border-b border-border bg-muted/30 p-6">
        <h3 className="font-bold text-lg tracking-tight">예산 집행 분석</h3>
        <p className="text-muted-foreground text-sm mt-1">카테고리별 예산 대비 실제 지출 비교</p>
      </div>

      <div className="p-6">
        <ResponsiveContainer width="100%" height={400}>
          <BarChart
            data={data}
            margin={{ top: 20, right: 30, left: 20, bottom: 60 }}
            barGap={8}
          >
            <CartesianGrid
              strokeDasharray="3 3"
              stroke="hsl(var(--border))"
              opacity={0.3}
              vertical={false}
            />
            <XAxis
              dataKey="categoryName"
              angle={-45}
              textAnchor="end"
              height={80}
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
            <Tooltip content={<CustomTooltip />} cursor={{ fill: 'hsl(var(--muted))', opacity: 0.1 }} />
            <Legend
              wrapperStyle={{
                paddingTop: '20px',
                fontSize: '13px',
                fontWeight: 500,
              }}
              iconType="circle"
            />
            <Bar dataKey="budgeted" name="예산" fill={COLORS.budget} radius={[8, 8, 0, 0]} />
            <Bar dataKey="actual" name="실제" radius={[8, 8, 0, 0]}>
              {data.map((entry, index) => (
                <Cell
                  key={`cell-${index}`}
                  fill={entry.actual > entry.budgeted ? COLORS.over : COLORS.actual}
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
}

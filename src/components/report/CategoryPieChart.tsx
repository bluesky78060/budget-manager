'use client';

import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';
import { Card } from '@/components/ui/card';
import type { CategoryData } from '@/hooks/useReports';
import { Skeleton } from '@/components/ui/skeleton';

interface CategoryPieChartProps {
  data: CategoryData[];
  loading?: boolean;
}

const CHART_COLORS = [
  'hsl(var(--chart-1))',
  'hsl(var(--chart-2))',
  'hsl(var(--chart-3))',
  'hsl(var(--chart-4))',
  'hsl(var(--chart-5))',
  '#8B5CF6',
  '#EC4899',
  '#F59E0B',
  '#10B981',
  '#3B82F6',
];

interface TooltipProps {
  active?: boolean;
  payload?: Array<{ payload: CategoryData }>;
}

function CustomTooltip({ active, payload }: TooltipProps) {
  if (!active || !payload || !payload.length) return null;

  const data = payload[0].payload;

  return (
    <div className="rounded-xl border border-border bg-card/95 p-4 shadow-2xl backdrop-blur-sm">
      <h4 className="font-semibold text-sm mb-3">{data.categoryName}</h4>
      <div className="space-y-2 text-xs">
        <div className="flex items-center justify-between gap-6">
          <span className="text-muted-foreground font-medium">금액</span>
          <span className="font-mono font-bold">
            {new Intl.NumberFormat('ko-KR', {
              style: 'currency',
              currency: 'KRW',
            }).format(data.amount)}
          </span>
        </div>
        <div className="flex items-center justify-between gap-6">
          <span className="text-muted-foreground font-medium">비율</span>
          <span className="font-mono font-bold text-primary">
            {data.percentage.toFixed(1)}%
          </span>
        </div>
      </div>
    </div>
  );
}

interface LabelProps {
  cx?: number;
  cy?: number;
  midAngle?: number;
  innerRadius?: number;
  outerRadius?: number;
  percentage: number;
}

function CustomLabel({ cx, cy, midAngle, innerRadius, outerRadius, percentage }: LabelProps) {
  if (!cx || !cy || midAngle === undefined || !innerRadius || !outerRadius) return null;

  const RADIAN = Math.PI / 180;
  const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
  const x = cx + radius * Math.cos(-midAngle * RADIAN);
  const y = cy + radius * Math.sin(-midAngle * RADIAN);

  if (percentage < 5) return null;

  return (
    <text
      x={x}
      y={y}
      fill="white"
      textAnchor={x > cx ? 'start' : 'end'}
      dominantBaseline="central"
      className="font-mono text-xs font-bold drop-shadow-lg"
    >
      {`${percentage.toFixed(1)}%`}
    </text>
  );
}

export function CategoryPieChart({ data, loading }: CategoryPieChartProps) {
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
                d="M11 3.055A9.001 9.001 0 1020.945 13H11V3.055z"
              />
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M20.488 9H15V3.512A9.025 9.025 0 0120.488 9z"
              />
            </svg>
          </div>
          <p className="text-muted-foreground text-sm font-medium">카테고리 데이터가 없습니다</p>
          <p className="text-muted-foreground/60 text-xs mt-1">선택한 기간의 데이터를 확인해주세요</p>
        </div>
      </Card>
    );
  }

  const totalAmount = data.reduce((sum, item) => sum + item.amount, 0);

  return (
    <Card className="overflow-hidden border-2 transition-all hover:shadow-xl">
      <div className="border-b border-border bg-muted/30 p-6">
        <h3 className="font-bold text-lg tracking-tight">카테고리별 지출 분석</h3>
        <p className="text-muted-foreground text-sm mt-1">지출 카테고리 비율 분포</p>
      </div>

      <div className="p-6">
        <div className="flex items-center justify-center mb-6">
          <div className="text-center">
            <div className="text-muted-foreground text-xs font-medium uppercase tracking-wider mb-1">
              총 지출
            </div>
            <div className="font-mono text-3xl font-bold bg-gradient-to-r from-violet-600 to-indigo-600 bg-clip-text text-transparent">
              {new Intl.NumberFormat('ko-KR', {
                style: 'currency',
                currency: 'KRW',
              }).format(totalAmount)}
            </div>
          </div>
        </div>

        <ResponsiveContainer width="100%" height={300}>
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              labelLine={false}
              label={(props) => <CustomLabel {...props} percentage={(props.percent ?? 0) * 100} />}
              outerRadius={100}
              innerRadius={60}
              fill="#8884d8"
              dataKey="amount"
              paddingAngle={2}
            >
              {data.map((entry, index) => (
                <Cell
                  key={`cell-${index}`}
                  fill={entry.color || CHART_COLORS[index % CHART_COLORS.length]}
                  className="transition-all duration-300 hover:opacity-80"
                />
              ))}
            </Pie>
            <Tooltip content={<CustomTooltip />} />
          </PieChart>
        </ResponsiveContainer>

        {/* Legend */}
        <div className="mt-6 grid grid-cols-2 gap-3">
          {data.map((item, index) => (
            <div
              key={item.categoryId}
              className="flex items-center gap-2 rounded-lg border border-border/50 bg-muted/20 p-2.5 transition-all hover:bg-muted/40"
            >
              <div
                className="h-3 w-3 rounded-full shadow-sm"
                style={{
                  backgroundColor: item.color || CHART_COLORS[index % CHART_COLORS.length],
                }}
              />
              <div className="flex-1 min-w-0">
                <div className="text-xs font-medium truncate">{item.categoryName}</div>
                <div className="text-muted-foreground text-[10px] font-mono">
                  {item.percentage.toFixed(1)}%
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </Card>
  );
}

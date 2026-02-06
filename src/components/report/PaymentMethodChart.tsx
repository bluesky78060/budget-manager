'use client';

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { Card } from '@/components/ui/card';
import type { PaymentMethodData } from '@/hooks/useReports';
import { Skeleton } from '@/components/ui/skeleton';
import { Wallet, CreditCard, Building2 } from 'lucide-react';
import type { PaymentMethod } from '@/types';

interface PaymentMethodChartProps {
  data: PaymentMethodData[];
  loading?: boolean;
}

const METHOD_CONFIG: Record<
  PaymentMethod,
  { label: string; icon: React.ReactNode; color: string }
> = {
  CASH: {
    label: '현금',
    icon: <Wallet className="h-4 w-4" />,
    color: 'hsl(var(--chart-3))',
  },
  CARD: {
    label: '카드',
    icon: <CreditCard className="h-4 w-4" />,
    color: 'hsl(var(--chart-1))',
  },
  TRANSFER: {
    label: '이체',
    icon: <Building2 className="h-4 w-4" />,
    color: 'hsl(var(--chart-2))',
  },
};

interface TooltipProps {
  active?: boolean;
  payload?: Array<{ payload: PaymentMethodData }>;
}

function CustomTooltip({ active, payload }: TooltipProps) {
  if (!active || !payload || !payload.length) return null;

  const data = payload[0].payload;
  const config = METHOD_CONFIG[data.method as PaymentMethod];

  return (
    <div className="rounded-xl border border-border bg-card/95 p-4 shadow-2xl backdrop-blur-sm">
      <div className="flex items-center gap-2 mb-3 border-b border-border/50 pb-2">
        {config.icon}
        <h4 className="font-semibold text-sm">{config.label}</h4>
      </div>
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
        <div className="flex items-center justify-between gap-6">
          <span className="text-muted-foreground font-medium">건수</span>
          <span className="font-mono font-bold text-muted-foreground">
            {data.count.toLocaleString()}건
          </span>
        </div>
      </div>
    </div>
  );
}

export function PaymentMethodChart({ data, loading }: PaymentMethodChartProps) {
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
            <Wallet className="h-8 w-8 text-muted-foreground" />
          </div>
          <p className="text-muted-foreground text-sm font-medium">결제 방법 데이터가 없습니다</p>
          <p className="text-muted-foreground/60 text-xs mt-1">선택한 기간의 데이터를 확인해주세요</p>
        </div>
      </Card>
    );
  }

  const chartData = data.map((item) => ({
    ...item,
    name: METHOD_CONFIG[item.method].label,
  }));

  return (
    <Card className="overflow-hidden border-2 transition-all hover:shadow-xl">
      <div className="border-b border-border bg-muted/30 p-6">
        <h3 className="font-bold text-lg tracking-tight">결제 방법 분석</h3>
        <p className="text-muted-foreground text-sm mt-1">결제 수단별 사용 현황</p>
      </div>

      <div className="p-6">
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 20 }}>
            <CartesianGrid
              strokeDasharray="3 3"
              stroke="hsl(var(--border))"
              opacity={0.3}
              vertical={false}
            />
            <XAxis
              dataKey="name"
              tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 13, fontWeight: 500 }}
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
            <Bar dataKey="amount" radius={[8, 8, 0, 0]} maxBarSize={120}>
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={METHOD_CONFIG[entry.method].color} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>

        {/* Stats Grid */}
        <div className="mt-6 grid grid-cols-3 gap-3">
          {data.map((item) => {
            const config = METHOD_CONFIG[item.method];
            return (
              <div
                key={item.method}
                className="rounded-lg border border-border/50 bg-muted/20 p-4 transition-all hover:bg-muted/40 hover:shadow-md"
              >
                <div className="flex items-center gap-2 mb-3">
                  <div
                    className="flex h-8 w-8 items-center justify-center rounded-full"
                    style={{ backgroundColor: config.color, opacity: 0.2 }}
                  >
                    <div style={{ color: config.color }}>{config.icon}</div>
                  </div>
                  <span className="text-sm font-semibold">{config.label}</span>
                </div>
                <div className="space-y-1.5">
                  <div className="text-lg font-bold font-mono">
                    {new Intl.NumberFormat('ko-KR', {
                      style: 'currency',
                      currency: 'KRW',
                      notation: 'compact',
                      maximumFractionDigits: 1,
                    }).format(item.amount)}
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-muted-foreground font-medium">{item.count}건</span>
                    <span className="font-mono font-bold" style={{ color: config.color }}>
                      {item.percentage.toFixed(1)}%
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </Card>
  );
}

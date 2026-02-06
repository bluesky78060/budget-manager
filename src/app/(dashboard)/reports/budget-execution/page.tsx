'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ReportPeriodSelector, type PeriodSelection } from '@/components/report/ReportPeriodSelector';
import { BudgetExecutionChart } from '@/components/report/BudgetExecutionChart';
import { ExecutionRateProgress } from '@/components/report/ExecutionRateProgress';
import { ReportExportButton } from '@/components/report/ReportExportButton';
import { useBudgetExecutionReport } from '@/hooks/useReports';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { ArrowLeft, AlertCircle, CheckCircle2 } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';

export default function BudgetExecutionDetailPage() {
  const currentYear = new Date().getFullYear();
  const currentMonth = new Date().getMonth() + 1;
  const currentQuarter = Math.ceil(currentMonth / 3);

  const [period, setPeriod] = useState<PeriodSelection>({
    type: 'quarter',
    year: currentYear,
    quarter: currentQuarter,
  });

  const { data, loading } = useBudgetExecutionReport(period.year, period.quarter);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('ko-KR', {
      style: 'currency',
      currency: 'KRW',
    }).format(amount);
  };

  const getStatusIcon = (rate: number) => {
    if (rate > 100) {
      return <AlertCircle className="h-4 w-4 text-rose-600" />;
    }
    if (rate > 80) {
      return <AlertCircle className="h-4 w-4 text-amber-600" />;
    }
    return <CheckCircle2 className="h-4 w-4 text-emerald-600" />;
  };

  const totals = data.reduce(
    (acc, item) => ({
      budgeted: acc.budgeted + item.budgeted,
      actual: acc.actual + item.actual,
      remaining: acc.remaining + item.remaining,
    }),
    { budgeted: 0, actual: 0, remaining: 0 }
  );

  const averageRate = data.length > 0
    ? data.reduce((sum, item) => sum + item.executionRate, 0) / data.length
    : 0;

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted/20">
      {/* Header */}
      <div className="border-b border-border/50 bg-background/80 backdrop-blur-sm sticky top-0 z-10">
        <div className="container mx-auto px-6 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link href="/reports">
                <Button variant="ghost" size="icon" className="h-9 w-9">
                  <ArrowLeft className="h-4 w-4" />
                </Button>
              </Link>
              <div>
                <h1 className="font-serif text-3xl font-bold tracking-tight bg-gradient-to-r from-violet-600 to-indigo-600 bg-clip-text text-transparent">
                  예산 집행 상세 보고서
                </h1>
                <p className="text-muted-foreground text-sm mt-2">
                  카테고리별 예산 대비 실제 지출 현황
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <ReportPeriodSelector value={period} onChange={setPeriod} />
              <ReportExportButton
                reportType="budget-execution"
                params={{
                  year: period.year,
                  ...(period.quarter && { quarter: period.quarter }),
                }}
                fileName={`budget_execution_${period.year}${period.quarter ? `_Q${period.quarter}` : ''}`}
              />
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-6 py-8">
        {/* Summary Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <Card className="border-2 p-6">
            <div className="text-muted-foreground text-xs font-medium uppercase tracking-wider mb-2">
              총 예산
            </div>
            <div className="font-mono text-2xl font-bold">
              {formatCurrency(totals.budgeted)}
            </div>
          </Card>
          <Card className="border-2 p-6">
            <div className="text-muted-foreground text-xs font-medium uppercase tracking-wider mb-2">
              총 지출
            </div>
            <div className="font-mono text-2xl font-bold">
              {formatCurrency(totals.actual)}
            </div>
          </Card>
          <Card className="border-2 p-6">
            <div className="text-muted-foreground text-xs font-medium uppercase tracking-wider mb-2">
              잔여 예산
            </div>
            <div className={`font-mono text-2xl font-bold ${totals.remaining < 0 ? 'text-rose-600' : 'text-emerald-600'}`}>
              {formatCurrency(totals.remaining)}
            </div>
          </Card>
          <Card className="border-2 p-6">
            <div className="text-muted-foreground text-xs font-medium uppercase tracking-wider mb-2">
              평균 집행률
            </div>
            <div className={`font-mono text-2xl font-bold ${averageRate > 100 ? 'text-rose-600' : averageRate > 80 ? 'text-amber-600' : 'text-emerald-600'}`}>
              {averageRate.toFixed(1)}%
            </div>
          </Card>
        </div>

        {/* Chart */}
        <div className="mb-8">
          <BudgetExecutionChart data={data} loading={loading} />
        </div>

        {/* Detailed Table */}
        <Card className="border-2 overflow-hidden">
          <div className="border-b border-border bg-muted/30 p-6">
            <h3 className="font-bold text-lg tracking-tight">카테고리별 상세 내역</h3>
            <p className="text-muted-foreground text-sm mt-1">예산 집행 현황 및 잔액</p>
          </div>

          <div className="overflow-x-auto">
            {loading ? (
              <div className="p-6 space-y-4">
                {[...Array(5)].map((_, i) => (
                  <Skeleton key={i} className="h-12 w-full" />
                ))}
              </div>
            ) : data.length === 0 ? (
              <div className="flex items-center justify-center p-12">
                <div className="text-center">
                  <p className="text-muted-foreground text-sm font-medium">데이터가 없습니다</p>
                  <p className="text-muted-foreground/60 text-xs mt-1">
                    선택한 기간의 데이터를 확인해주세요
                  </p>
                </div>
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow className="bg-muted/30">
                    <TableHead className="font-semibold">상태</TableHead>
                    <TableHead className="font-semibold">카테고리</TableHead>
                    <TableHead className="text-right font-semibold">예산</TableHead>
                    <TableHead className="text-right font-semibold">실제 지출</TableHead>
                    <TableHead className="text-right font-semibold">잔여 예산</TableHead>
                    <TableHead className="font-semibold">집행률</TableHead>
                    <TableHead className="w-1/4">진행 상황</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data.map((item) => (
                    <TableRow key={item.categoryId} className="hover:bg-muted/20">
                      <TableCell>{getStatusIcon(item.executionRate)}</TableCell>
                      <TableCell className="font-medium">{item.categoryName}</TableCell>
                      <TableCell className="text-right font-mono">
                        {formatCurrency(item.budgeted)}
                      </TableCell>
                      <TableCell className="text-right font-mono font-semibold">
                        {formatCurrency(item.actual)}
                      </TableCell>
                      <TableCell className={`text-right font-mono font-semibold ${item.remaining < 0 ? 'text-rose-600' : 'text-emerald-600'}`}>
                        {formatCurrency(item.remaining)}
                      </TableCell>
                      <TableCell>
                        <span
                          className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-bold font-mono ${
                            item.executionRate > 100
                              ? 'bg-rose-500/10 text-rose-600'
                              : item.executionRate > 80
                                ? 'bg-amber-500/10 text-amber-600'
                                : 'bg-emerald-500/10 text-emerald-600'
                          }`}
                        >
                          {item.executionRate.toFixed(1)}%
                        </span>
                      </TableCell>
                      <TableCell>
                        <ExecutionRateProgress
                          budgeted={item.budgeted}
                          actual={item.actual}
                          showLabel={false}
                          size="sm"
                        />
                      </TableCell>
                    </TableRow>
                  ))}
                  {/* Total Row */}
                  <TableRow className="bg-muted/40 font-semibold border-t-2 border-border">
                    <TableCell></TableCell>
                    <TableCell>합계</TableCell>
                    <TableCell className="text-right font-mono">
                      {formatCurrency(totals.budgeted)}
                    </TableCell>
                    <TableCell className="text-right font-mono">
                      {formatCurrency(totals.actual)}
                    </TableCell>
                    <TableCell className={`text-right font-mono ${totals.remaining < 0 ? 'text-rose-600' : 'text-emerald-600'}`}>
                      {formatCurrency(totals.remaining)}
                    </TableCell>
                    <TableCell>
                      <span
                        className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-bold font-mono ${
                          averageRate > 100
                            ? 'bg-rose-500/10 text-rose-600'
                            : averageRate > 80
                              ? 'bg-amber-500/10 text-amber-600'
                              : 'bg-emerald-500/10 text-emerald-600'
                        }`}
                      >
                        {averageRate.toFixed(1)}%
                      </span>
                    </TableCell>
                    <TableCell></TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}

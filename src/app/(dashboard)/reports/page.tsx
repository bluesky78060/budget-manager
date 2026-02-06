'use client';

import { useState, useMemo } from 'react';
import { ReportPeriodSelector, type PeriodSelection } from '@/components/report/ReportPeriodSelector';
import { BudgetExecutionChart } from '@/components/report/BudgetExecutionChart';
import { IncomeExpenseChart } from '@/components/report/IncomeExpenseChart';
import { CategoryPieChart } from '@/components/report/CategoryPieChart';
import { PaymentMethodChart } from '@/components/report/PaymentMethodChart';
import { ReportExportButton } from '@/components/report/ReportExportButton';
import {
  useBudgetExecutionReport,
  useIncomeExpenseReport,
  useCategoryReport,
  usePaymentMethodReport,
  useReportSummary,
} from '@/hooks/useReports';
import { Card } from '@/components/ui/card';
import { BarChart3, TrendingUp, Wallet, ArrowUpDown } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';

export default function ReportsPage() {
  const currentYear = new Date().getFullYear();
  const currentMonth = new Date().getMonth() + 1;

  const [period, setPeriod] = useState<PeriodSelection>({
    type: 'month',
    year: currentYear,
    month: currentMonth,
  });

  // Calculate date range for API calls
  const dateRange = useMemo(() => {
    let startDate: Date;
    let endDate: Date;

    if (period.type === 'custom' && period.startDate && period.endDate) {
      startDate = period.startDate;
      endDate = period.endDate;
    } else if (period.type === 'month' && period.month) {
      startDate = new Date(period.year, period.month - 1, 1);
      endDate = new Date(period.year, period.month, 0, 23, 59, 59);
    } else if (period.type === 'quarter' && period.quarter) {
      const startMonth = (period.quarter - 1) * 3;
      startDate = new Date(period.year, startMonth, 1);
      endDate = new Date(period.year, startMonth + 3, 0, 23, 59, 59);
    } else {
      startDate = new Date(period.year, 0, 1);
      endDate = new Date(period.year, 11, 31, 23, 59, 59);
    }

    return { startDate, endDate };
  }, [period]);

  // Fetch data
  const budgetExecution = useBudgetExecutionReport(period.year, period.quarter);
  const incomeExpense = useIncomeExpenseReport(dateRange.startDate, dateRange.endDate);
  const categoryData = useCategoryReport(dateRange.startDate, dateRange.endDate);
  const paymentMethod = usePaymentMethodReport(dateRange.startDate, dateRange.endDate);
  const summary = useReportSummary(
    period.type === 'custom' ? 'month' : period.type,
    period.year,
    period.month,
    period.quarter
  );

  const isLoading = summary.loading;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold text-slate-900 dark:text-slate-100">보고서</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">예산 집행 현황과 재무 분석을 확인합니다</p>
        </div>
        <div className="flex items-center gap-3">
          <ReportPeriodSelector value={period} onChange={setPeriod} />
          <ReportExportButton
            reportType="full"
            params={{
              year: period.year,
              ...(period.quarter && { quarter: period.quarter }),
              ...(period.month && { month: period.month }),
            }}
            fileName={`report_${period.year}_${period.quarter || period.month || 'full'}`}
          />
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <SummaryCard
            title="총 예산"
            value={summary.data?.totalBudget || 0}
            icon={<Wallet className="h-5 w-5" />}
            loading={isLoading}
            variant="gradient"
          />
          <SummaryCard
            title="총 지출"
            value={summary.data?.totalExpense || 0}
            icon={<TrendingUp className="h-5 w-5" />}
            loading={isLoading}
            trend={
              summary.data && summary.data.totalBudget > 0
                ? {
                    value:
                      ((summary.data.totalExpense - summary.data.totalBudget) /
                        summary.data.totalBudget) *
                      100,
                    isPositive: summary.data.totalExpense <= summary.data.totalBudget,
                  }
                : undefined
            }
          />
          <SummaryCard
            title="총 수입"
            value={summary.data?.totalIncome || 0}
            icon={<ArrowUpDown className="h-5 w-5" />}
            loading={isLoading}
          />
          <SummaryCard
            title="평균 집행률"
            value={`${summary.data?.averageExecutionRate.toFixed(1) || 0}%`}
            icon={<BarChart3 className="h-5 w-5" />}
            loading={isLoading}
            variant={
              summary.data && summary.data.averageExecutionRate > 100
                ? 'danger'
                : summary.data && summary.data.averageExecutionRate > 80
                  ? 'warning'
                  : 'success'
            }
          />
        </div>

      {/* Main Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Budget Execution - Full Width on Mobile, Half on Desktop */}
        <div className="lg:col-span-2">
          <BudgetExecutionChart data={budgetExecution.data} loading={budgetExecution.loading} />
        </div>

        {/* Income/Expense Trend */}
        <IncomeExpenseChart data={incomeExpense.data} loading={incomeExpense.loading} />

        {/* Category Distribution */}
        <CategoryPieChart data={categoryData.data} loading={categoryData.loading} />
      </div>

      {/* Payment Method Analysis */}
      <PaymentMethodChart data={paymentMethod.data} loading={paymentMethod.loading} />
    </div>
  );
}

interface SummaryCardProps {
  title: string;
  value: number | string;
  icon: React.ReactNode;
  loading?: boolean;
  trend?: {
    value: number;
    isPositive: boolean;
  };
  variant?: 'default' | 'gradient' | 'success' | 'warning' | 'danger';
}

function SummaryCard({ title, value, icon, loading, trend, variant = 'default' }: SummaryCardProps) {
  const variantStyles = {
    default: 'bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-800 dark:to-slate-900 border border-slate-200 dark:border-slate-700',
    gradient: 'bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-800 dark:to-slate-900 border border-slate-200 dark:border-slate-700',
    success: 'bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-800 dark:to-slate-900 border border-slate-200 dark:border-slate-700',
    warning: 'bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-800 dark:to-slate-900 border border-slate-200 dark:border-slate-700',
    danger: 'bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-800 dark:to-slate-900 border border-slate-200 dark:border-slate-700',
  };

  if (loading) {
    return (
      <Card className="p-6">
        <Skeleton className="h-20 w-full" />
      </Card>
    );
  }

  return (
    <Card className={`overflow-hidden transition-all hover:shadow-lg ${variantStyles[variant]}`}>
      <div className="p-6">
        <div className="flex items-center justify-between mb-4">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            {title}
          </p>
          <div className="p-2.5 bg-slate-200 dark:bg-slate-700 rounded-lg">
            {icon}
          </div>
        </div>
        <div className="flex items-end justify-between">
          <div className="text-lg font-semibold text-slate-900 dark:text-slate-100">
            {typeof value === 'number'
              ? new Intl.NumberFormat('ko-KR', {
                  style: 'currency',
                  currency: 'KRW',
                  notation: 'compact',
                  maximumFractionDigits: 1,
                }).format(value)
              : value}
          </div>
          {trend && (
            <span
              className={`text-xs font-mono font-bold ${
                trend.isPositive ? 'text-emerald-600' : 'text-rose-600'
              }`}
            >
              {trend.isPositive ? '+' : ''}
              {trend.value.toFixed(1)}%
            </span>
          )}
        </div>
      </div>
    </Card>
  );
}

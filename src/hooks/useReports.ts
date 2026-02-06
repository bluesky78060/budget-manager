'use client';

import { useState, useEffect } from 'react';
import type { PaymentMethod } from '@/types';

// Report Data Types
export interface BudgetExecutionData {
  categoryId: string;
  categoryName: string;
  budgeted: number;
  actual: number;
  executionRate: number;
  remaining: number;
}

export interface IncomeExpenseData {
  month: string;
  income: number;
  expense: number;
  net: number;
}

export interface CategoryData {
  categoryId: string;
  categoryName: string;
  amount: number;
  percentage: number;
  color: string;
}

export interface PaymentMethodData {
  method: PaymentMethod;
  amount: number;
  percentage: number;
  count: number;
}

export interface ReportSummary {
  totalBudget: number;
  totalExpense: number;
  totalIncome: number;
  netBalance: number;
  averageExecutionRate: number;
  periodLabel: string;
}

// Hook for Budget Execution Report
export function useBudgetExecutionReport(year: number, quarter?: number) {
  const [data, setData] = useState<BudgetExecutionData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setError(null);

        const params = new URLSearchParams({
          year: year.toString(),
          ...(quarter && { quarter: quarter.toString() }),
        });

        const response = await fetch(`/api/reports/budget-execution?${params}`);
        if (!response.ok) throw new Error('Failed to fetch budget execution data');

        const result = await response.json();

        // Transform API response to match component expectations
        const transformedData = result.data?.categories?.map((cat: {
          categoryId: string;
          categoryName: string;
          budgetAmount?: string | number;
          executedAmount?: string | number;
          executionRate?: number;
          remaining?: string | number;
        }) => ({
          categoryId: cat.categoryId,
          categoryName: cat.categoryName,
          budgeted: typeof cat.budgetAmount === 'string' ? parseFloat(cat.budgetAmount) : (cat.budgetAmount || 0),
          actual: typeof cat.executedAmount === 'string' ? parseFloat(cat.executedAmount) : (cat.executedAmount || 0),
          executionRate: cat.executionRate || 0,
          remaining: typeof cat.remaining === 'string' ? parseFloat(cat.remaining) : (cat.remaining || 0),
        })) || [];

        setData(transformedData);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unknown error');
        setData([]);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [year, quarter]);

  return { data, loading, error };
}

// Hook for Income/Expense Report
export function useIncomeExpenseReport(startDate: Date, endDate: Date) {
  const [data, setData] = useState<IncomeExpenseData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setError(null);

        const params = new URLSearchParams({
          startDate: startDate.toISOString(),
          endDate: endDate.toISOString(),
        });

        const response = await fetch(`/api/reports/income-expense?${params}`);
        if (!response.ok) throw new Error('Failed to fetch income/expense data');

        const result = await response.json();

        // Transform API response
        const transformedData = result.data?.byMonth?.map((m: {
          month: string;
          income?: string | number;
          expense?: string | number;
          net?: string | number;
        }) => ({
          month: m.month,
          income: typeof m.income === 'string' ? parseFloat(m.income) : (m.income || 0),
          expense: typeof m.expense === 'string' ? parseFloat(m.expense) : (m.expense || 0),
          net: typeof m.net === 'string' ? parseFloat(m.net) : (m.net || 0),
        })) || [];

        setData(transformedData);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unknown error');
        setData([]);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [startDate, endDate]);

  return { data, loading, error };
}

// Hook for Category Report
export function useCategoryReport(startDate: Date, endDate: Date) {
  const [data, setData] = useState<CategoryData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setError(null);

        const params = new URLSearchParams({
          startDate: startDate.toISOString(),
          endDate: endDate.toISOString(),
        });

        const response = await fetch(`/api/reports/category?${params}`);
        if (!response.ok) throw new Error('Failed to fetch category data');

        const result = await response.json();
        setData(result.data || []);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unknown error');
        setData([]);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [startDate, endDate]);

  return { data, loading, error };
}

// Hook for Payment Method Report
export function usePaymentMethodReport(startDate: Date, endDate: Date) {
  const [data, setData] = useState<PaymentMethodData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setError(null);

        const params = new URLSearchParams({
          startDate: startDate.toISOString(),
          endDate: endDate.toISOString(),
        });

        const response = await fetch(`/api/reports/payment-method?${params}`);
        if (!response.ok) throw new Error('Failed to fetch payment method data');

        const result = await response.json();
        setData(result.data || []);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unknown error');
        setData([]);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [startDate, endDate]);

  return { data, loading, error };
}

// Hook for Report Summary
export function useReportSummary(
  period: 'month' | 'quarter' | 'year',
  year: number,
  month?: number,
  quarter?: number
) {
  const [data, setData] = useState<ReportSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setError(null);

        const params = new URLSearchParams({
          period,
          year: year.toString(),
          ...(month && { month: month.toString() }),
          ...(quarter && { quarter: quarter.toString() }),
        });

        const response = await fetch(`/api/reports/summary?${params}`);
        if (!response.ok) throw new Error('Failed to fetch summary data');

        const result = await response.json();

        // Transform API response
        const apiData = result.data;
        if (apiData) {
          const transformedData: ReportSummary = {
            totalBudget: parseFloat(apiData.budgetExecution?.totalBudget || '0'),
            totalExpense: parseFloat(apiData.cashFlow?.expense || '0'),
            totalIncome: parseFloat(apiData.cashFlow?.income || '0'),
            netBalance: parseFloat(apiData.cashFlow?.net || '0'),
            averageExecutionRate: apiData.budgetExecution?.executionRate || 0,
            periodLabel: formatPeriodLabel(period, year, month, quarter),
          };
          setData(transformedData);
        } else {
          setData(null);
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unknown error');
        setData(null);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [period, year, month, quarter]);

  return { data, loading, error };
}

function formatPeriodLabel(
  period: 'month' | 'quarter' | 'year',
  year: number,
  month?: number,
  quarter?: number
): string {
  if (period === 'month' && month) {
    return `${year}년 ${month}월`;
  }
  if (period === 'quarter' && quarter) {
    return `${year}년 ${quarter}분기`;
  }
  return `${year}년`;
}

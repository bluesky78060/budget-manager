'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';

export interface DashboardData {
  // 예산 현황
  totalBudget: number;
  usedBudget: number;
  remainingBudget: number;
  executionRate: number;

  // 지출 현황
  pendingExpenses: number;
  approvedExpenses: number;
  totalExpenseAmount: number;

  // 출납 현황
  currentBalance: number;
  monthlyIncome: number;
  monthlyExpense: number;

  // 승인 대기
  pendingApprovals: number;
}

export interface DashboardStats {
  data: DashboardData | null;
  isLoading: boolean;
  error: string | null;
  refetch: () => void;
}

export function useDashboard(): DashboardStats {
  const { data: session } = useSession();
  const [data, setData] = useState<DashboardData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchDashboardData = async () => {
    if (!session?.user) {
      setIsLoading(false);
      return;
    }

    try {
      setIsLoading(true);
      setError(null);

      const response = await fetch('/api/dashboard');

      if (!response.ok) {
        throw new Error('대시보드 데이터를 불러오는데 실패했습니다');
      }

      const result = await response.json();
      setData(result.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : '알 수 없는 오류가 발생했습니다');
      console.error('Dashboard fetch error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, [session]);

  return {
    data,
    isLoading,
    error,
    refetch: fetchDashboardData,
  };
}

export function useDashboardStats() {
  return useDashboard();
}

'use client';

import { useDashboardStats } from '@/hooks/useDashboard';
import { useSession } from 'next-auth/react';
import { StatCard } from '@/components/dashboard/StatCard';
import { BudgetOverview } from '@/components/dashboard/BudgetOverview';
import { RecentExpenses } from '@/components/dashboard/RecentExpenses';
import { RecentTransactions } from '@/components/dashboard/RecentTransactions';
import { PendingApprovals } from '@/components/dashboard/PendingApprovals';
import { QuickActions } from '@/components/dashboard/QuickActions';
import { Skeleton } from '@/components/ui/skeleton';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { hasPermission, PERMISSIONS } from '@/lib/permissions';
import {
  Wallet,
  Receipt,
  TrendingUp,
  DollarSign,
  AlertCircle,
} from 'lucide-react';
import { useEffect, useState } from 'react';

interface Expense {
  id: string;
  title: string;
  amount: number;
  status: 'PENDING' | 'APPROVED' | 'REJECTED' | 'PAID';
  isUrgent: boolean;
  category: {
    name: string;
  };
  requester: {
    name: string;
  };
  createdAt: Date;
}

interface Transaction {
  id: string;
  description: string;
  amount: number;
  type: 'INCOME' | 'EXPENSE';
  balance: number;
  category?: {
    name: string;
  };
  date: Date;
}

export default function DashboardPage() {
  const { data: session } = useSession();
  const { data, isLoading, error } = useDashboardStats();
  const [recentExpenses, setRecentExpenses] = useState<Expense[]>([]);
  const [recentTransactions, setRecentTransactions] = useState<Transaction[]>([]);
  const [loadingRecent, setLoadingRecent] = useState(true);

  const canApprove = session?.user?.role
    ? hasPermission(session.user.role, PERMISSIONS.EXPENSE_APPROVE)
    : false;

  useEffect(() => {
    const fetchRecentData = async () => {
      try {
        const [expensesRes, transactionsRes] = await Promise.all([
          fetch('/api/expenses?limit=5'),
          fetch('/api/transactions?limit=5'),
        ]);

        if (expensesRes.ok) {
          const expensesData = await expensesRes.json();
          setRecentExpenses(expensesData.data || []);
        }

        if (transactionsRes.ok) {
          const transactionsData = await transactionsRes.json();
          setRecentTransactions(transactionsData.data || []);
        }
      } catch (err) {
        console.error('Failed to fetch recent data:', err);
      } finally {
        setLoadingRecent(false);
      }
    };

    if (session?.user) {
      fetchRecentData();
    }
  }, [session]);

  if (error) {
    return (
      <div className="container mx-auto p-6">
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      </div>
    );
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('ko-KR', {
      style: 'currency',
      currency: 'KRW',
      notation: 'compact',
      maximumFractionDigits: 0,
    }).format(amount);
  };

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Welcome Header */}
      <div className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight">
          안녕하세요, {session?.user?.name || '사용자'}님
        </h1>
        <p className="text-muted-foreground">
          오늘의 예산 현황을 확인해보세요
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {isLoading ? (
          <>
            {[...Array(4)].map((_, i) => (
              <Skeleton key={i} className="h-[140px] rounded-xl" />
            ))}
          </>
        ) : (
          <>
            <StatCard
              title="총 예산"
              value={formatCurrency(data?.totalBudget || 0)}
              icon={Wallet}
              variant="info"
              description="이번 연도 총 예산"
            />
            <StatCard
              title="사용 예산"
              value={formatCurrency(data?.usedBudget || 0)}
              icon={TrendingUp}
              variant={
                (data?.executionRate || 0) > 80
                  ? (data?.executionRate || 0) > 100
                    ? 'danger'
                    : 'warning'
                  : 'success'
              }
              description={`실행률 ${(data?.executionRate || 0).toFixed(1)}%`}
            />
            <StatCard
              title="승인 대기"
              value={data?.pendingExpenses || 0}
              icon={Receipt}
              variant="warning"
              description="승인이 필요한 지출"
            />
            <StatCard
              title="현재 잔액"
              value={formatCurrency(data?.currentBalance || 0)}
              icon={DollarSign}
              variant="default"
              description="출납부 기준"
            />
          </>
        )}
      </div>

      {/* Main Content Grid */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Left Column: 2/3 width */}
        <div className="lg:col-span-2 space-y-6">
          {/* Budget Overview */}
          {isLoading ? (
            <Skeleton className="h-[320px] rounded-xl" />
          ) : (
            <BudgetOverview
              totalBudget={data?.totalBudget || 0}
              usedBudget={data?.usedBudget || 0}
              remainingBudget={data?.remainingBudget || 0}
              executionRate={data?.executionRate || 0}
            />
          )}

          {/* Recent Expenses */}
          {loadingRecent ? (
            <Skeleton className="h-[400px] rounded-xl" />
          ) : (
            <RecentExpenses expenses={recentExpenses} />
          )}
        </div>

        {/* Right Column: 1/3 width */}
        <div className="space-y-6">
          {/* Pending Approvals (only for users with approval permission) */}
          {canApprove && (
            <>
              {isLoading ? (
                <Skeleton className="h-[280px] rounded-xl" />
              ) : (
                <PendingApprovals
                  count={data?.pendingApprovals || 0}
                  urgentCount={
                    recentExpenses.filter(
                      (e) => e.status === 'PENDING' && e.isUrgent
                    ).length
                  }
                />
              )}
            </>
          )}

          {/* Quick Actions */}
          <QuickActions />

          {/* Recent Transactions */}
          {loadingRecent ? (
            <Skeleton className="h-[400px] rounded-xl" />
          ) : (
            <RecentTransactions
              transactions={recentTransactions}
              currentBalance={data?.currentBalance || 0}
            />
          )}
        </div>
      </div>
    </div>
  );
}

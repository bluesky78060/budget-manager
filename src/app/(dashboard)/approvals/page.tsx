'use client';

import { useState } from 'react';
import { CheckCircle2, Clock, SortAsc, AlertTriangle } from 'lucide-react';
import { PendingApprovalCard } from '@/components/approval/PendingApprovalCard';
import { usePendingApprovals } from '@/hooks/useApprovals';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

type SortOption = 'urgent' | 'amount-desc' | 'amount-asc' | 'date-desc' | 'date-asc';

export default function ApprovalsPage() {
  const { approvals, loading, refetch } = usePendingApprovals();
  const [sortBy, setSortBy] = useState<SortOption>('urgent');

  // Sort approvals
  const sortedApprovals = [...approvals].sort((a, b) => {
    switch (sortBy) {
      case 'urgent':
        if (a.isUrgent !== b.isUrgent) return a.isUrgent ? -1 : 1;
        return parseFloat(b.amount) - parseFloat(a.amount);
      case 'amount-desc':
        return parseFloat(b.amount) - parseFloat(a.amount);
      case 'amount-asc':
        return parseFloat(a.amount) - parseFloat(b.amount);
      case 'date-desc':
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      case 'date-asc':
        return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
      default:
        return 0;
    }
  });

  if (loading) {
    return (
      <div className="flex h-[calc(100vh-200px)] items-center justify-center">
        <div className="text-center">
          <Clock className="mx-auto h-8 w-8 animate-spin text-slate-400" />
          <p className="mt-4 text-sm text-slate-500 dark:text-slate-400">승인 대기 목록을 불러오는 중...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 p-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900 dark:text-slate-100">승인 대기</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            내가 승인해야 할 지출 요청을 확인하고 처리하세요
          </p>
        </div>

        {approvals.length > 0 && (
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <SortAsc className="h-4 w-4 text-slate-400" />
              <Select value={sortBy} onValueChange={(value) => setSortBy(value as SortOption)}>
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="정렬 기준" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="urgent">긴급 우선</SelectItem>
                  <SelectItem value="amount-desc">금액 높은순</SelectItem>
                  <SelectItem value="amount-asc">금액 낮은순</SelectItem>
                  <SelectItem value="date-desc">최신순</SelectItem>
                  <SelectItem value="date-asc">오래된순</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        )}
      </div>

      {/* Stats */}
      {approvals.length > 0 && (
        <div className="grid gap-4 md:grid-cols-3">
          <Card className="p-5 bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-800 dark:to-slate-900 border border-slate-200 dark:border-slate-700 shadow-sm hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">전체 대기</p>
                <p className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                  {approvals.length}건
                </p>
              </div>
              <div className="p-2.5 bg-slate-200 dark:bg-slate-700 rounded-lg">
                <Clock className="size-4 text-slate-600 dark:text-slate-300" />
              </div>
            </div>
          </Card>

          <Card className="p-5 bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-800 dark:to-slate-900 border border-slate-200 dark:border-slate-700 shadow-sm hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">긴급</p>
                <p className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                  {approvals.filter((a) => a.isUrgent).length}건
                </p>
              </div>
              <div className="p-2.5 bg-slate-200 dark:bg-slate-700 rounded-lg">
                <AlertTriangle className="size-4 text-slate-600 dark:text-slate-300" />
              </div>
            </div>
          </Card>

          <Card className="p-5 bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-800 dark:to-slate-900 border border-slate-200 dark:border-slate-700 shadow-sm hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">총 금액</p>
                <p className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                  {new Intl.NumberFormat('ko-KR', {
                    notation: 'compact',
                    compactDisplay: 'short',
                  }).format(
                    approvals.reduce((sum, a) => sum + parseFloat(a.amount), 0)
                  )}원
                </p>
              </div>
              <div className="p-2.5 bg-slate-200 dark:bg-slate-700 rounded-lg">
                <div className="text-base font-semibold text-slate-600 dark:text-slate-300">₩</div>
              </div>
            </div>
          </Card>
        </div>
      )}

      {/* Approval list */}
      {approvals.length === 0 ? (
        <Card className="p-16 text-center border border-slate-200 dark:border-slate-800">
          <div className="max-w-sm mx-auto space-y-4">
            <div className="size-16 mx-auto bg-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center">
              <CheckCircle2 className="size-8 text-slate-400" />
            </div>
            <div>
              <h3 className="font-medium text-slate-900 dark:text-slate-100 mb-1">
                승인 대기 중인 항목이 없습니다
              </h3>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                현재 승인이 필요한 지출 요청이 없습니다
              </p>
            </div>
          </div>
        </Card>
      ) : (
        <div className="grid gap-6 md:grid-cols-2">
          {sortedApprovals.map((approval) => (
            <PendingApprovalCard
              key={approval.id}
              expense={approval}
              canApprove={true}
              onSuccess={refetch}
            />
          ))}
        </div>
      )}
    </div>
  );
}

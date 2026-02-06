'use client';

import { AlertCircle, User, Calendar, Tag } from 'lucide-react';
import { format } from 'date-fns';
import { ko } from 'date-fns/locale';
import Link from 'next/link';
import { Badge } from '@/components/ui/badge';
import { ApprovalActions } from './ApprovalActions';
import type { Expense } from '@/hooks/useApprovals';
import { cn, formatCurrency } from '@/lib/utils';

interface PendingApprovalCardProps {
  expense: Expense;
  canApprove: boolean;
  onSuccess?: () => void;
}

export function PendingApprovalCard({
  expense,
  canApprove,
  onSuccess,
}: PendingApprovalCardProps) {
  const currentStep = (expense.approvals?.length ?? 0) + 1;

  return (
    <div
      className={cn(
        'group relative overflow-hidden rounded-xl border-2 bg-white p-6 shadow-sm transition-all hover:shadow-lg',
        expense.isUrgent
          ? 'border-rose-200 bg-gradient-to-br from-rose-50/50 to-white'
          : 'border-slate-200 hover:border-violet-200',
      )}
    >
      {/* Urgent indicator */}
      {expense.isUrgent && (
        <div className="absolute top-0 right-0 rounded-bl-xl bg-rose-500 px-3 py-1 text-xs font-bold text-white shadow-lg">
          긴급
        </div>
      )}

      <div className="space-y-4">
        {/* Header */}
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1">
            <div className="flex items-center gap-2">
              <h3 className="text-lg font-semibold text-slate-900">
                {expense.title}
              </h3>
              {expense.isUrgent && (
                <AlertCircle className="h-5 w-5 text-rose-500 animate-pulse" />
              )}
            </div>
            {expense.description && (
              <p className="mt-1 text-sm text-slate-600 line-clamp-2">
                {expense.description}
              </p>
            )}
          </div>

          {/* Amount */}
          <div className="text-right">
            <p className="text-2xl font-bold text-violet-600">
              {formatCurrency(expense.amount)}
            </p>
            <Badge variant="secondary" className="mt-1">
              단계 {currentStep}
            </Badge>
          </div>
        </div>

        {/* Details grid */}
        <div className="grid grid-cols-3 gap-4 rounded-lg bg-slate-50 p-4">
          <div className="flex items-center gap-2">
            <User className="h-4 w-4 text-slate-400" />
            <div>
              <p className="text-xs text-slate-500">요청자</p>
              <p className="text-sm font-medium text-slate-900">
                {expense.requester.name}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Tag className="h-4 w-4 text-slate-400" />
            <div>
              <p className="text-xs text-slate-500">카테고리</p>
              <p className="text-sm font-medium text-slate-900">
                {expense.category.name}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4 text-slate-400" />
            <div>
              <p className="text-xs text-slate-500">요청일</p>
              <p className="text-sm font-medium text-slate-900">
                {format(new Date(expense.createdAt), 'M월 d일', { locale: ko })}
              </p>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-3">
          <Link
            href={`/expenses/${expense.id}`}
            className="flex-1 rounded-lg border-2 border-slate-200 bg-white px-4 py-2 text-center text-sm font-medium text-slate-700 transition-all hover:border-violet-300 hover:bg-violet-50"
          >
            상세보기
          </Link>
          {canApprove && (
            <div className="flex-1">
              <ApprovalActions
                expenseId={expense.id}
                canApprove={canApprove}
                onSuccess={onSuccess}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

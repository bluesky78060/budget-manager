'use client';

import { Check, X, Clock } from 'lucide-react';
import { format } from 'date-fns';
import { ko } from 'date-fns/locale';
import type { Approval } from '@/hooks/useApprovals';
import { cn } from '@/lib/utils';

interface ApprovalTimelineProps {
  approvals: Approval[];
  currentStep?: number;
}

const ROLE_DISPLAY: Record<string, string> = {
  LEADER: '팀장',
  ACCOUNTANT: '회계',
  ADMIN: '관리자',
};

export function ApprovalTimeline({ approvals, currentStep = 1 }: ApprovalTimelineProps) {
  const sortedApprovals = [...approvals].sort((a, b) => a.step - b.step);

  return (
    <div className="relative space-y-6">
      {/* Vertical connector line */}
      <div className="absolute left-[15px] top-8 bottom-8 w-[2px] bg-gradient-to-b from-violet-200 via-indigo-200 to-slate-200" />

      {sortedApprovals.map((approval, index) => {
        const isApproved = approval.status === 'APPROVED';
        const isRejected = approval.status === 'REJECTED';
        const isCurrent = approval.step === currentStep;

        return (
          <div key={approval.id} className="relative flex gap-4">
            {/* Status icon */}
            <div
              className={cn(
                'relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 transition-all duration-300',
                isApproved &&
                  'border-emerald-500 bg-emerald-50 text-emerald-600 shadow-lg shadow-emerald-500/20',
                isRejected &&
                  'border-rose-500 bg-rose-50 text-rose-600 shadow-lg shadow-rose-500/20',
                !isApproved &&
                  !isRejected &&
                  isCurrent &&
                  'border-violet-500 bg-violet-50 text-violet-600 shadow-lg shadow-violet-500/20 animate-pulse',
                !isApproved &&
                  !isRejected &&
                  !isCurrent &&
                  'border-slate-300 bg-slate-50 text-slate-400',
              )}
            >
              {isApproved && <Check className="h-4 w-4" />}
              {isRejected && <X className="h-4 w-4" />}
              {!isApproved && !isRejected && <Clock className="h-4 w-4" />}
            </div>

            {/* Content */}
            <div className="flex-1 pb-6">
              <div
                className={cn(
                  'rounded-lg border-2 bg-white p-4 transition-all duration-300',
                  isApproved && 'border-emerald-200 shadow-sm shadow-emerald-500/10',
                  isRejected && 'border-rose-200 shadow-sm shadow-rose-500/10',
                  !isApproved &&
                    !isRejected &&
                    isCurrent &&
                    'border-violet-200 shadow-md shadow-violet-500/10',
                  !isApproved && !isRejected && !isCurrent && 'border-slate-200',
                )}
              >
                {/* Header */}
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <h4 className="font-medium text-slate-900">
                        {approval.approver.name}
                      </h4>
                      <span
                        className={cn(
                          'rounded-full px-2 py-0.5 text-xs font-medium',
                          isApproved && 'bg-emerald-100 text-emerald-700',
                          isRejected && 'bg-rose-100 text-rose-700',
                          !isApproved &&
                            !isRejected &&
                            'bg-violet-100 text-violet-700',
                        )}
                      >
                        {ROLE_DISPLAY[approval.approver.role] || approval.approver.role}
                      </span>
                    </div>
                    <p className="mt-1 text-sm text-slate-500">
                      {approval.approver.email}
                    </p>
                  </div>

                  {/* Status badge */}
                  <div
                    className={cn(
                      'flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium',
                      isApproved && 'bg-emerald-100 text-emerald-700',
                      isRejected && 'bg-rose-100 text-rose-700',
                      !isApproved && !isRejected && 'bg-slate-100 text-slate-600',
                    )}
                  >
                    {isApproved && (
                      <>
                        <Check className="h-3 w-3" />
                        승인됨
                      </>
                    )}
                    {isRejected && (
                      <>
                        <X className="h-3 w-3" />
                        거절됨
                      </>
                    )}
                    {!isApproved && !isRejected && (
                      <>
                        <Clock className="h-3 w-3" />
                        대기중
                      </>
                    )}
                  </div>
                </div>

                {/* Comment */}
                {approval.comment && (
                  <div className="mt-3 rounded-lg bg-slate-50 p-3">
                    <p className="text-sm leading-relaxed text-slate-700">
                      {approval.comment}
                    </p>
                  </div>
                )}

                {/* Timestamp */}
                <div className="mt-3 flex items-center gap-2 text-xs text-slate-400">
                  <Clock className="h-3 w-3" />
                  {format(new Date(approval.createdAt), 'PPp', { locale: ko })}
                </div>
              </div>
            </div>
          </div>
        );
      })}

      {/* Pending step indicator */}
      {approvals.length === 0 && (
        <div className="relative flex gap-4">
          <div className="relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 border-violet-500 bg-violet-50 text-violet-600 shadow-lg shadow-violet-500/20 animate-pulse">
            <Clock className="h-4 w-4" />
          </div>
          <div className="flex-1 pb-6">
            <div className="rounded-lg border-2 border-violet-200 bg-white p-4 shadow-md shadow-violet-500/10">
              <p className="text-sm text-slate-600">승인 대기중...</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

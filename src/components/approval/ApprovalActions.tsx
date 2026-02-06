'use client';

import { useState } from 'react';
import { Check, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { RejectModal } from './RejectModal';
import { useApproveExpense, useRejectExpense } from '@/hooks/useApprovals';
import { cn } from '@/lib/utils';

interface ApprovalActionsProps {
  expenseId: string;
  canApprove: boolean;
  onSuccess?: () => void;
  className?: string;
}

export function ApprovalActions({
  expenseId,
  canApprove,
  onSuccess,
  className,
}: ApprovalActionsProps) {
  const [showRejectModal, setShowRejectModal] = useState(false);
  const { approve, loading: approving } = useApproveExpense();
  const { reject, loading: rejecting } = useRejectExpense();

  if (!canApprove) {
    return null;
  }

  const handleApprove = async () => {
    try {
      await approve(expenseId);
      onSuccess?.();
    } catch (error) {
      // Error already handled by the hook
    }
  };

  const handleReject = async (reason: string) => {
    try {
      await reject(expenseId, reason);
      setShowRejectModal(false);
      onSuccess?.();
    } catch (error) {
      // Error already handled by the hook
    }
  };

  const loading = approving || rejecting;

  return (
    <>
      <div className={cn('flex gap-3', className)}>
        <Button
          onClick={handleApprove}
          disabled={loading}
          className="flex-1 gap-2 bg-emerald-600 hover:bg-emerald-700 focus-visible:ring-emerald-500 shadow-lg shadow-emerald-500/30"
        >
          <Check className="h-4 w-4" />
          {approving ? '승인 중...' : '승인'}
        </Button>
        <Button
          onClick={() => setShowRejectModal(true)}
          disabled={loading}
          variant="destructive"
          className="flex-1 gap-2 shadow-lg shadow-rose-500/30"
        >
          <X className="h-4 w-4" />
          거절
        </Button>
      </div>

      <RejectModal
        open={showRejectModal}
        onOpenChange={setShowRejectModal}
        onConfirm={handleReject}
        loading={rejecting}
      />
    </>
  );
}

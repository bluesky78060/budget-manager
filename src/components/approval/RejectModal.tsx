'use client';

import { useState } from 'react';
import { X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';

interface RejectModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: (reason: string) => void;
  loading?: boolean;
}

export function RejectModal({
  open,
  onOpenChange,
  onConfirm,
  loading = false,
}: RejectModalProps) {
  const [reason, setReason] = useState('');
  const [error, setError] = useState('');

  const handleConfirm = () => {
    if (!reason.trim()) {
      setError('거절 사유를 입력해주세요');
      return;
    }
    onConfirm(reason);
    setReason('');
    setError('');
  };

  const handleCancel = () => {
    setReason('');
    setError('');
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-rose-700">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-rose-100">
              <X className="h-4 w-4" />
            </div>
            지출 거절
          </DialogTitle>
          <DialogDescription>
            지출을 거절하는 이유를 입력해주세요. 요청자에게 전달됩니다.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="reason" className="text-sm font-medium">
              거절 사유 <span className="text-rose-500">*</span>
            </Label>
            <Textarea
              id="reason"
              placeholder="예: 예산 초과로 인한 거절, 증빙 서류 부족 등"
              value={reason}
              onChange={(e) => {
                setReason(e.target.value);
                setError('');
              }}
              className="min-h-[120px] resize-none"
              disabled={loading}
            />
            {error && <p className="text-sm text-rose-600">{error}</p>}
          </div>

          <div className="rounded-lg border border-amber-200 bg-amber-50 p-3">
            <p className="text-sm text-amber-800">
              거절 후에는 취소할 수 없습니다. 신중하게 결정해주세요.
            </p>
          </div>
        </div>

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={handleCancel}
            disabled={loading}
          >
            취소
          </Button>
          <Button
            type="button"
            variant="destructive"
            onClick={handleConfirm}
            disabled={loading}
          >
            {loading ? '처리중...' : '거절하기'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

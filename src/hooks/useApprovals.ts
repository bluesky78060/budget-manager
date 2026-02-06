'use client';

import { useState, useEffect } from 'react';
import { toast } from 'sonner';

export interface Expense {
  id: string;
  title: string;
  description: string | null;
  amount: string;
  categoryId: string;
  requesterId: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED' | 'PAID';
  isUrgent: boolean;
  createdAt: string;
  updatedAt: string;
  requester: {
    id: string;
    name: string;
    email: string;
    role: string;
  };
  category: {
    id: string;
    name: string;
    code: string;
  };
  approvals: Approval[];
}

export interface Approval {
  id: string;
  expenseId: string;
  approverId: string;
  status: 'APPROVED' | 'REJECTED';
  comment: string | null;
  step: number;
  createdAt: string;
  approver: {
    id: string;
    name: string;
    email: string;
    role: string;
  };
}

export function usePendingApprovals() {
  const [approvals, setApprovals] = useState<Expense[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchApprovals = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/expenses/pending-approvals');

      if (!response.ok) {
        throw new Error('Failed to fetch pending approvals');
      }

      const data = await response.json();
      setApprovals(data.data || []);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
      toast.error('승인 대기 목록을 불러오는데 실패했습니다');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApprovals();
  }, []);

  return {
    approvals,
    loading,
    error,
    refetch: fetchApprovals,
  };
}

export function useApproveExpense() {
  const [loading, setLoading] = useState(false);

  const approve = async (expenseId: string, comment?: string) => {
    setLoading(true);
    try {
      const response = await fetch(`/api/expenses/${expenseId}/approve`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ comment }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to approve expense');
      }

      const data = await response.json();
      toast.success('지출이 승인되었습니다');
      return data;
    } catch (err) {
      toast.error(err instanceof Error ? err.message : '승인에 실패했습니다');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  return { approve, loading };
}

export function useRejectExpense() {
  const [loading, setLoading] = useState(false);

  const reject = async (expenseId: string, reason: string) => {
    if (!reason.trim()) {
      toast.error('거절 사유를 입력해주세요');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`/api/expenses/${expenseId}/reject`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ reason }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to reject expense');
      }

      const data = await response.json();
      toast.success('지출이 거절되었습니다');
      return data;
    } catch (err) {
      toast.error(err instanceof Error ? err.message : '거절에 실패했습니다');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  return { reject, loading };
}

export function useExpenseApprovalHistory(expenseId: string) {
  const [history, setHistory] = useState<Approval[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        setLoading(true);
        const response = await fetch(`/api/expenses/${expenseId}/approval-history`);

        if (!response.ok) {
          throw new Error('Failed to fetch approval history');
        }

        const data = await response.json();
        setHistory(data.data || []);
        setError(null);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unknown error');
        toast.error('승인 이력을 불러오는데 실패했습니다');
      } finally {
        setLoading(false);
      }
    };

    if (expenseId) {
      fetchHistory();
    }
  }, [expenseId]);

  return { history, loading, error };
}

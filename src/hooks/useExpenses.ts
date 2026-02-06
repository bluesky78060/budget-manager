"use client"

import * as React from "react"
import type { ExpenseStatus, ExpenseFilter } from "@/types"

export interface Expense {
  id: string
  title: string
  description?: string | null
  amount: number
  categoryId: string
  categoryName: string
  categoryCode: string
  requesterId: string
  requesterName: string
  status: ExpenseStatus
  isUrgent: boolean
  attachments: {
    id: string
    filename: string
    originalName: string
    url: string
    mimeType: string
    size: number
  }[]
  approvals: {
    id: string
    approverId: string
    approverName: string
    status: "APPROVED" | "REJECTED"
    comment?: string | null
    step: number
    createdAt: Date
  }[]
  createdAt: Date
  updatedAt: Date
}

export interface ExpenseFormData {
  title: string
  description?: string
  amount: number
  categoryId: string
  isUrgent?: boolean
  attachments?: File[]
}

export function useExpenses(filters?: ExpenseFilter) {
  const [expenses, setExpenses] = React.useState<Expense[]>([])
  const [loading, setLoading] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)

  // Mock data for demonstration
  React.useEffect(() => {
    setLoading(true)
    // Simulate API call
    setTimeout(() => {
      setExpenses([
        {
          id: "1",
          title: "노트북 구매",
          description: "개발팀 신규 인력용 MacBook Pro 16인치",
          amount: 3500000,
          categoryId: "cat1",
          categoryName: "장비 구매",
          categoryCode: "EQ-001",
          requesterId: "user1",
          requesterName: "김철수",
          status: "PENDING",
          isUrgent: true,
          attachments: [
            {
              id: "att1",
              filename: "quote_macbook.pdf",
              originalName: "견적서_맥북.pdf",
              url: "/uploads/quote_macbook.pdf",
              mimeType: "application/pdf",
              size: 524288,
            },
          ],
          approvals: [],
          createdAt: new Date("2024-02-05"),
          updatedAt: new Date("2024-02-05"),
        },
        {
          id: "2",
          title: "출장비 정산",
          description: "부산 고객사 미팅 출장비",
          amount: 450000,
          categoryId: "cat2",
          categoryName: "출장비",
          categoryCode: "TR-001",
          requesterId: "user2",
          requesterName: "이영희",
          status: "APPROVED",
          isUrgent: false,
          attachments: [
            {
              id: "att2",
              filename: "receipt_train.jpg",
              originalName: "기차표.jpg",
              url: "/uploads/receipt_train.jpg",
              mimeType: "image/jpeg",
              size: 256000,
            },
          ],
          approvals: [
            {
              id: "app1",
              approverId: "admin1",
              approverName: "박관리자",
              status: "APPROVED",
              comment: "승인합니다",
              step: 1,
              createdAt: new Date("2024-02-04"),
            },
          ],
          createdAt: new Date("2024-02-03"),
          updatedAt: new Date("2024-02-04"),
        },
        {
          id: "3",
          title: "서버 호스팅 비용",
          description: "AWS 2024년 2월 사용료",
          amount: 1200000,
          categoryId: "cat3",
          categoryName: "운영비",
          categoryCode: "OP-001",
          requesterId: "user3",
          requesterName: "최개발",
          status: "PAID",
          isUrgent: false,
          attachments: [],
          approvals: [
            {
              id: "app2",
              approverId: "admin1",
              approverName: "박관리자",
              status: "APPROVED",
              comment: null,
              step: 1,
              createdAt: new Date("2024-02-01"),
            },
          ],
          createdAt: new Date("2024-01-30"),
          updatedAt: new Date("2024-02-02"),
        },
        {
          id: "4",
          title: "마케팅 광고비",
          description: "구글 애즈 2월 캠페인 비용",
          amount: 5000000,
          categoryId: "cat4",
          categoryName: "마케팅",
          categoryCode: "MK-001",
          requesterId: "user4",
          requesterName: "정마케터",
          status: "REJECTED",
          isUrgent: false,
          attachments: [],
          approvals: [
            {
              id: "app3",
              approverId: "admin1",
              approverName: "박관리자",
              status: "REJECTED",
              comment: "예산 초과로 반려합니다. 금액 조정 후 재신청 바랍니다.",
              step: 1,
              createdAt: new Date("2024-02-05"),
            },
          ],
          createdAt: new Date("2024-02-04"),
          updatedAt: new Date("2024-02-05"),
        },
        {
          id: "5",
          title: "사무용품 구매",
          description: "프린터 토너 및 A4 용지",
          amount: 150000,
          categoryId: "cat3",
          categoryName: "운영비",
          categoryCode: "OP-001",
          requesterId: "user1",
          requesterName: "김철수",
          status: "PENDING",
          isUrgent: false,
          attachments: [],
          approvals: [],
          createdAt: new Date("2024-02-06"),
          updatedAt: new Date("2024-02-06"),
        },
      ])
      setLoading(false)
    }, 500)
  }, [filters])

  const createExpense = React.useCallback(async (data: ExpenseFormData) => {
    try {
      setLoading(true)
      setError(null)

      // Mock API call
      await new Promise(resolve => setTimeout(resolve, 500))

      const newExpense: Expense = {
        id: Math.random().toString(36).substr(2, 9),
        title: data.title,
        description: data.description || null,
        amount: data.amount,
        categoryId: data.categoryId,
        categoryName: "카테고리명", // In real app, fetch from category
        categoryCode: "CODE",
        requesterId: "current-user",
        requesterName: "현재 사용자",
        status: "PENDING",
        isUrgent: data.isUrgent || false,
        attachments: [],
        approvals: [],
        createdAt: new Date(),
        updatedAt: new Date(),
      }

      setExpenses(prev => [newExpense, ...prev])
      return newExpense
    } catch (err) {
      setError(err instanceof Error ? err.message : "지출 요청 생성 실패")
      throw err
    } finally {
      setLoading(false)
    }
  }, [])

  const updateExpense = React.useCallback(async (id: string, data: Partial<ExpenseFormData>) => {
    try {
      setLoading(true)
      setError(null)

      // Mock API call
      await new Promise(resolve => setTimeout(resolve, 500))

      setExpenses(prev => prev.map(expense => {
        if (expense.id !== id) return expense

        const { attachments, ...restData } = data
        return {
          ...expense,
          ...restData,
          updatedAt: new Date()
        }
      }))
    } catch (err) {
      setError(err instanceof Error ? err.message : "지출 요청 수정 실패")
      throw err
    } finally {
      setLoading(false)
    }
  }, [])

  const deleteExpense = React.useCallback(async (id: string) => {
    try {
      setLoading(true)
      setError(null)

      // Mock API call
      await new Promise(resolve => setTimeout(resolve, 500))

      setExpenses(prev => prev.filter(expense => expense.id !== id))
    } catch (err) {
      setError(err instanceof Error ? err.message : "지출 요청 삭제 실패")
      throw err
    } finally {
      setLoading(false)
    }
  }, [])

  return {
    expenses,
    loading,
    error,
    createExpense,
    updateExpense,
    deleteExpense,
  }
}

export function useExpense(id: string) {
  const { expenses, loading, error } = useExpenses()
  const expense = React.useMemo(() => expenses.find(e => e.id === id), [expenses, id])

  return {
    expense,
    loading,
    error,
  }
}

export function useCreateExpense() {
  const { createExpense } = useExpenses()
  return { createExpense }
}

export function useUpdateExpense() {
  const { updateExpense } = useExpenses()
  return { updateExpense }
}

export function useDeleteExpense() {
  const { deleteExpense } = useExpenses()
  return { deleteExpense }
}

"use client"

import * as React from "react"
import type { TransactionType, PaymentMethod, TransactionFilter } from "@/types"

export interface Transaction {
  id: string
  date: Date
  type: TransactionType
  amount: number
  description: string
  paymentMethod: PaymentMethod
  balance: number
  expenseId?: string | null
  expenseTitle?: string | null
  attachments: {
    id: string
    filename: string
    originalName: string
    url: string
    mimeType: string
    size: number
  }[]
  createdBy: string
  createdByName: string
  createdAt: Date
  updatedAt: Date
}

export interface TransactionFormData {
  date: Date
  type: TransactionType
  amount: number
  description: string
  paymentMethod: PaymentMethod
  expenseId?: string | null
  attachments?: File[]
}

export interface TransactionSummary {
  currentBalance: number
  totalIncome: number
  totalExpense: number
  netChange: number
}

export function useTransactions(filters?: TransactionFilter) {
  const [transactions, setTransactions] = React.useState<Transaction[]>([])
  const [loading, setLoading] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)

  // Mock data for demonstration
  React.useEffect(() => {
    setLoading(true)
    // Simulate API call
    setTimeout(() => {
      let balance = 50000000 // Starting balance: 50M

      const mockData: Transaction[] = [
        {
          id: "1",
          date: new Date("2024-02-01"),
          type: "INCOME",
          amount: 20000000,
          description: "정부 지원금 입금",
          paymentMethod: "TRANSFER",
          balance: balance + 20000000,
          expenseId: null,
          expenseTitle: null,
          attachments: [],
          createdBy: "user1",
          createdByName: "박관리자",
          createdAt: new Date("2024-02-01"),
          updatedAt: new Date("2024-02-01"),
        },
        {
          id: "2",
          date: new Date("2024-02-03"),
          type: "EXPENSE",
          amount: 450000,
          description: "출장비 정산 - 부산 고객사 미팅",
          paymentMethod: "TRANSFER",
          balance: (balance = balance + 20000000 - 450000),
          expenseId: "exp2",
          expenseTitle: "출장비 정산",
          attachments: [],
          createdBy: "user1",
          createdByName: "박관리자",
          createdAt: new Date("2024-02-03"),
          updatedAt: new Date("2024-02-03"),
        },
        {
          id: "3",
          date: new Date("2024-02-04"),
          type: "EXPENSE",
          amount: 1200000,
          description: "AWS 호스팅 비용 2월분",
          paymentMethod: "CARD",
          balance: (balance = balance - 1200000),
          expenseId: "exp3",
          expenseTitle: "서버 호스팅 비용",
          attachments: [],
          createdBy: "user1",
          createdByName: "박관리자",
          createdAt: new Date("2024-02-04"),
          updatedAt: new Date("2024-02-04"),
        },
        {
          id: "4",
          date: new Date("2024-02-05"),
          type: "INCOME",
          amount: 15000000,
          description: "프로젝트 대금 입금 - A사",
          paymentMethod: "TRANSFER",
          balance: (balance = balance + 15000000),
          expenseId: null,
          expenseTitle: null,
          attachments: [],
          createdBy: "user2",
          createdByName: "김재무",
          createdAt: new Date("2024-02-05"),
          updatedAt: new Date("2024-02-05"),
        },
        {
          id: "5",
          date: new Date("2024-02-05"),
          type: "EXPENSE",
          amount: 3500000,
          description: "MacBook Pro 16 구매",
          paymentMethod: "CARD",
          balance: (balance = balance - 3500000),
          expenseId: "exp1",
          expenseTitle: "노트북 구매",
          attachments: [],
          createdBy: "user1",
          createdByName: "박관리자",
          createdAt: new Date("2024-02-05"),
          updatedAt: new Date("2024-02-05"),
        },
        {
          id: "6",
          date: new Date("2024-02-06"),
          type: "EXPENSE",
          amount: 150000,
          description: "사무용품 구매 - 프린터 토너, A4용지",
          paymentMethod: "CASH",
          balance: (balance = balance - 150000),
          expenseId: "exp5",
          expenseTitle: "사무용품 구매",
          attachments: [],
          createdBy: "user1",
          createdByName: "박관리자",
          createdAt: new Date("2024-02-06"),
          updatedAt: new Date("2024-02-06"),
        },
      ]

      setTransactions(mockData.reverse()) // Most recent first
      setLoading(false)
    }, 500)
  }, [filters])

  const createTransaction = React.useCallback(async (data: TransactionFormData) => {
    try {
      setLoading(true)
      setError(null)

      // Mock API call
      await new Promise(resolve => setTimeout(resolve, 500))

      // Calculate new balance
      const currentBalance = transactions[0]?.balance || 0
      const newBalance = data.type === "INCOME"
        ? currentBalance + data.amount
        : currentBalance - data.amount

      const newTransaction: Transaction = {
        id: Math.random().toString(36).substr(2, 9),
        date: data.date,
        type: data.type,
        amount: data.amount,
        description: data.description,
        paymentMethod: data.paymentMethod,
        balance: newBalance,
        expenseId: data.expenseId || null,
        expenseTitle: data.expenseId ? "연결된 지출" : null,
        attachments: [],
        createdBy: "current-user",
        createdByName: "현재 사용자",
        createdAt: new Date(),
        updatedAt: new Date(),
      }

      setTransactions(prev => [newTransaction, ...prev])
      return newTransaction
    } catch (err) {
      setError(err instanceof Error ? err.message : "출납 기록 생성 실패")
      throw err
    } finally {
      setLoading(false)
    }
  }, [transactions])

  const updateTransaction = React.useCallback(async (id: string, data: Partial<TransactionFormData>) => {
    try {
      setLoading(true)
      setError(null)

      // Mock API call
      await new Promise(resolve => setTimeout(resolve, 500))

      setTransactions(prev => prev.map(transaction => {
        if (transaction.id !== id) return transaction

        const { attachments, ...restData } = data
        return {
          ...transaction,
          ...restData,
          updatedAt: new Date()
        }
      }))
    } catch (err) {
      setError(err instanceof Error ? err.message : "출납 기록 수정 실패")
      throw err
    } finally {
      setLoading(false)
    }
  }, [])

  const deleteTransaction = React.useCallback(async (id: string) => {
    try {
      setLoading(true)
      setError(null)

      // Mock API call
      await new Promise(resolve => setTimeout(resolve, 500))

      setTransactions(prev => prev.filter(transaction => transaction.id !== id))
    } catch (err) {
      setError(err instanceof Error ? err.message : "출납 기록 삭제 실패")
      throw err
    } finally {
      setLoading(false)
    }
  }, [])

  return {
    transactions,
    loading,
    error,
    createTransaction,
    updateTransaction,
    deleteTransaction,
  }
}

export function useTransaction(id: string) {
  const { transactions, loading, error } = useTransactions()
  const transaction = React.useMemo(() => transactions.find(t => t.id === id), [transactions, id])

  return {
    transaction,
    loading,
    error,
  }
}

export function useCreateTransaction() {
  const { createTransaction } = useTransactions()
  return { createTransaction }
}

export function useUpdateTransaction() {
  const { updateTransaction } = useTransactions()
  return { updateTransaction }
}

export function useDeleteTransaction() {
  const { deleteTransaction } = useTransactions()
  return { deleteTransaction }
}

export function useTransactionSummary(period?: { startDate: Date; endDate: Date }) {
  const { transactions } = useTransactions()

  const summary = React.useMemo<TransactionSummary>(() => {
    let filteredTransactions = transactions

    if (period) {
      filteredTransactions = transactions.filter(t => {
        const tDate = new Date(t.date)
        return tDate >= period.startDate && tDate <= period.endDate
      })
    }

    const totalIncome = filteredTransactions
      .filter(t => t.type === "INCOME")
      .reduce((sum, t) => sum + t.amount, 0)

    const totalExpense = filteredTransactions
      .filter(t => t.type === "EXPENSE")
      .reduce((sum, t) => sum + t.amount, 0)

    const currentBalance = transactions[0]?.balance || 0
    const netChange = totalIncome - totalExpense

    return {
      currentBalance,
      totalIncome,
      totalExpense,
      netChange,
    }
  }, [transactions, period])

  return summary
}

"use client"

import * as React from "react"
import type { BudgetStatus } from "@/types"

export interface Budget {
  id: string
  year: number
  quarter: number | null
  categoryId: string
  categoryName: string
  categoryCode: string
  amount: number
  spentAmount: number
  status: BudgetStatus
  note?: string | null
  createdAt: Date
  updatedAt: Date
}

export interface BudgetFormData {
  year: number
  quarter: number | null
  categoryId: string
  amount: number
  note?: string
}

export function useBudgets() {
  const [budgets, setBudgets] = React.useState<Budget[]>([])
  const [loading, setLoading] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)

  // Mock data for demonstration
  React.useEffect(() => {
    setLoading(true)
    // Simulate API call
    setTimeout(() => {
      setBudgets([
        {
          id: "1",
          year: 2024,
          quarter: 1,
          categoryId: "cat1",
          categoryName: "인건비",
          categoryCode: "100",
          amount: 50000000,
          spentAmount: 35000000,
          status: "APPROVED",
          note: "1분기 인건비 예산",
          createdAt: new Date("2024-01-01"),
          updatedAt: new Date("2024-01-01"),
        },
        {
          id: "2",
          year: 2024,
          quarter: 1,
          categoryId: "cat2",
          categoryName: "운영비",
          categoryCode: "200",
          amount: 30000000,
          spentAmount: 27000000,
          status: "APPROVED",
          note: "1분기 운영비 예산",
          createdAt: new Date("2024-01-01"),
          updatedAt: new Date("2024-01-01"),
        },
        {
          id: "3",
          year: 2024,
          quarter: 2,
          categoryId: "cat1",
          categoryName: "인건비",
          categoryCode: "100",
          amount: 50000000,
          spentAmount: 12000000,
          status: "PENDING",
          note: "2분기 인건비 예산",
          createdAt: new Date("2024-04-01"),
          updatedAt: new Date("2024-04-01"),
        },
        {
          id: "4",
          year: 2024,
          quarter: null,
          categoryId: "cat3",
          categoryName: "사업비",
          categoryCode: "300",
          amount: 100000000,
          spentAmount: 45000000,
          status: "DRAFT",
          note: "연간 사업비 예산",
          createdAt: new Date("2024-01-01"),
          updatedAt: new Date("2024-01-01"),
        },
      ])
      setLoading(false)
    }, 500)
  }, [])

  const createBudget = React.useCallback(async (data: BudgetFormData) => {
    try {
      setLoading(true)
      setError(null)

      // Mock API call
      await new Promise(resolve => setTimeout(resolve, 500))

      const newBudget: Budget = {
        id: Math.random().toString(36).substr(2, 9),
        ...data,
        categoryName: "카테고리명", // In real app, fetch from category
        categoryCode: "CODE",
        spentAmount: 0,
        status: "DRAFT",
        createdAt: new Date(),
        updatedAt: new Date(),
      }

      setBudgets(prev => [...prev, newBudget])
      return newBudget
    } catch (err) {
      setError(err instanceof Error ? err.message : "예산 생성 실패")
      throw err
    } finally {
      setLoading(false)
    }
  }, [])

  const updateBudget = React.useCallback(async (id: string, data: Partial<BudgetFormData>) => {
    try {
      setLoading(true)
      setError(null)

      // Mock API call
      await new Promise(resolve => setTimeout(resolve, 500))

      setBudgets(prev => prev.map(budget =>
        budget.id === id
          ? { ...budget, ...data, updatedAt: new Date() }
          : budget
      ))
    } catch (err) {
      setError(err instanceof Error ? err.message : "예산 수정 실패")
      throw err
    } finally {
      setLoading(false)
    }
  }, [])

  const deleteBudget = React.useCallback(async (id: string) => {
    try {
      setLoading(true)
      setError(null)

      // Mock API call
      await new Promise(resolve => setTimeout(resolve, 500))

      setBudgets(prev => prev.filter(budget => budget.id !== id))
    } catch (err) {
      setError(err instanceof Error ? err.message : "예산 삭제 실패")
      throw err
    } finally {
      setLoading(false)
    }
  }, [])

  const updateStatus = React.useCallback(async (id: string, status: BudgetStatus) => {
    try {
      setLoading(true)
      setError(null)

      // Mock API call
      await new Promise(resolve => setTimeout(resolve, 500))

      setBudgets(prev => prev.map(budget =>
        budget.id === id
          ? { ...budget, status, updatedAt: new Date() }
          : budget
      ))
    } catch (err) {
      setError(err instanceof Error ? err.message : "상태 변경 실패")
      throw err
    } finally {
      setLoading(false)
    }
  }, [])

  return {
    budgets,
    loading,
    error,
    createBudget,
    updateBudget,
    deleteBudget,
    updateStatus,
  }
}

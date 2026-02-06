"use client"

import { useState, useCallback } from "react"

export interface BudgetCategory {
  id: string
  name: string
  code: string
  parentId: string | null
  children?: BudgetCategory[]
  createdAt: string
  updatedAt: string
}

export interface CreateCategoryInput {
  name: string
  code: string
  parentId: string | null
}

export interface UpdateCategoryInput {
  id: string
  name: string
  code: string
  parentId: string | null
}

interface UseBudgetCategoriesReturn {
  categories: BudgetCategory[]
  loading: boolean
  error: string | null
  fetchCategories: () => Promise<void>
  createCategory: (input: CreateCategoryInput) => Promise<void>
  updateCategory: (input: UpdateCategoryInput) => Promise<void>
  deleteCategory: (id: string) => Promise<void>
}

export function useBudgetCategories(): UseBudgetCategoriesReturn {
  const [categories, setCategories] = useState<BudgetCategory[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetchCategories = useCallback(async () => {
    try {
      setLoading(true)
      setError(null)
      const response = await fetch("/api/budget/categories")
      if (!response.ok) {
        throw new Error("카테고리 조회 실패")
      }
      const data = await response.json()
      setCategories(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : "알 수 없는 오류")
    } finally {
      setLoading(false)
    }
  }, [])

  const createCategory = useCallback(
    async (input: CreateCategoryInput) => {
      try {
        setLoading(true)
        setError(null)
        const response = await fetch("/api/budget/categories", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(input),
        })
        if (!response.ok) {
          throw new Error("카테고리 생성 실패")
        }
        const newCategory = await response.json()
        // Optimistic update
        setCategories((prev) => [...prev, newCategory])
      } catch (err) {
        setError(err instanceof Error ? err.message : "알 수 없는 오류")
        throw err
      } finally {
        setLoading(false)
      }
    },
    []
  )

  const updateCategory = useCallback(
    async (input: UpdateCategoryInput) => {
      try {
        setLoading(true)
        setError(null)
        const response = await fetch(`/api/budget/categories/${input.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: input.name,
            code: input.code,
            parentId: input.parentId,
          }),
        })
        if (!response.ok) {
          throw new Error("카테고리 수정 실패")
        }
        const updatedCategory = await response.json()
        // Optimistic update
        setCategories((prev) =>
          prev.map((cat) => (cat.id === input.id ? updatedCategory : cat))
        )
      } catch (err) {
        setError(err instanceof Error ? err.message : "알 수 없는 오류")
        throw err
      } finally {
        setLoading(false)
      }
    },
    []
  )

  const deleteCategory = useCallback(async (id: string) => {
    try {
      setLoading(true)
      setError(null)
      const response = await fetch(`/api/budget/categories/${id}`, {
        method: "DELETE",
      })
      if (!response.ok) {
        throw new Error("카테고리 삭제 실패")
      }
      // Optimistic update
      setCategories((prev) => prev.filter((cat) => cat.id !== id))
    } catch (err) {
      setError(err instanceof Error ? err.message : "알 수 없는 오류")
      throw err
    } finally {
      setLoading(false)
    }
  }, [])

  return {
    categories,
    loading,
    error,
    fetchCategories,
    createCategory,
    updateCategory,
    deleteCategory,
  }
}

"use client"

import { useState, useEffect, useMemo } from "react"
import {
  Folder,
  FolderOpen,
  File,
  Plus,
  Edit,
  Trash,
  ChevronRight,
  ChevronDown,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { CategoryForm } from "./CategoryForm"
import {
  useBudgetCategories,
  type BudgetCategory,
  type CreateCategoryInput,
  type UpdateCategoryInput,
} from "@/hooks/useBudgetCategories"
import { cn } from "@/lib/utils"

interface TreeNode extends BudgetCategory {
  level: number
  children: TreeNode[]
}

interface CategoryTreeProps {
  onSelectCategory?: (category: BudgetCategory) => void
  selectedCategoryId?: string
}

export function CategoryTree({
  onSelectCategory,
  selectedCategoryId,
}: CategoryTreeProps) {
  const {
    categories,
    loading,
    error,
    fetchCategories,
    createCategory,
    updateCategory,
    deleteCategory,
  } = useBudgetCategories()

  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set())
  const [formOpen, setFormOpen] = useState(false)
  const [formMode, setFormMode] = useState<"create" | "update">("create")
  const [editingCategory, setEditingCategory] = useState<BudgetCategory | null>(
    null
  )

  useEffect(() => {
    fetchCategories()
  }, [fetchCategories])

  const treeData = useMemo(() => {
    const buildTree = (
      items: BudgetCategory[],
      parentId: string | null = null,
      level: number = 0
    ): TreeNode[] => {
      return items
        .filter((item) => item.parentId === parentId)
        .map((item) => ({
          ...item,
          level,
          children: buildTree(items, item.id, level + 1),
        }))
    }
    return buildTree(categories)
  }, [categories])

  const toggleExpand = (id: string) => {
    setExpandedIds((prev) => {
      const next = new Set(prev)
      if (next.has(id)) {
        next.delete(id)
      } else {
        next.add(id)
      }
      return next
    })
  }

  const handleCreate = () => {
    setFormMode("create")
    setEditingCategory(null)
    setFormOpen(true)
  }

  const handleEdit = (category: BudgetCategory) => {
    setFormMode("update")
    setEditingCategory(category)
    setFormOpen(true)
  }

  const handleDelete = async (id: string) => {
    if (confirm("이 카테고리를 삭제하시겠습니까?")) {
      try {
        await deleteCategory(id)
      } catch (err) {
        console.error("Delete failed:", err)
      }
    }
  }

  const handleFormSubmit = async (
    values: Omit<CreateCategoryInput, "id">
  ) => {
    if (formMode === "create") {
      await createCategory(values as CreateCategoryInput)
    } else if (editingCategory) {
      await updateCategory({
        id: editingCategory.id,
        ...values,
      } as UpdateCategoryInput)
    }
    await fetchCategories()
  }

  const renderNode = (node: TreeNode) => {
    const isExpanded = expandedIds.has(node.id)
    const isSelected = selectedCategoryId === node.id
    const hasChildren = node.children.length > 0

    return (
      <div key={node.id} className="select-none">
        <div
          className={cn(
            "group flex items-center gap-2 py-2 px-3 rounded-md transition-all border-2",
            isSelected
              ? "bg-black text-white dark:bg-white dark:text-black border-black dark:border-white shadow-[4px_4px_0px_0px_rgba(0,0,0,0.3)] dark:shadow-[4px_4px_0px_0px_rgba(255,255,255,0.3)]"
              : "border-transparent hover:border-black dark:hover:border-white hover:shadow-[2px_2px_0px_0px_rgba(0,0,0,0.2)] dark:hover:shadow-[2px_2px_0px_0px_rgba(255,255,255,0.2)]"
          )}
          style={{ paddingLeft: `${node.level * 24 + 12}px` }}
        >
          {hasChildren ? (
            <button
              onClick={() => toggleExpand(node.id)}
              className="flex-shrink-0 p-0.5 hover:bg-black/10 dark:hover:bg-white/10 rounded transition-colors"
            >
              {isExpanded ? (
                <ChevronDown className="size-4 font-bold" />
              ) : (
                <ChevronRight className="size-4 font-bold" />
              )}
            </button>
          ) : (
            <div className="size-5 flex-shrink-0" />
          )}

          <div className="flex-shrink-0">
            {hasChildren ? (
              isExpanded ? (
                <FolderOpen className="size-5" strokeWidth={2.5} />
              ) : (
                <Folder className="size-5" strokeWidth={2.5} />
              )
            ) : (
              <File className="size-4 ml-0.5" strokeWidth={2.5} />
            )}
          </div>

          <button
            onClick={() => onSelectCategory?.(node)}
            className="flex-1 text-left font-bold tracking-tight truncate"
          >
            {node.name}
          </button>

          <div className="flex-shrink-0 font-mono text-xs font-bold px-2 py-1 bg-black/5 dark:bg-white/5 rounded border border-black/20 dark:border-white/20">
            {node.code}
          </div>

          <div className="flex-shrink-0 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
            <Button
              size="icon-xs"
              variant="ghost"
              onClick={(e) => {
                e.stopPropagation()
                handleEdit(node)
              }}
              className="border border-black/20 dark:border-white/20 hover:border-black dark:hover:border-white hover:bg-black/10 dark:hover:bg-white/10"
            >
              <Edit className="size-3" strokeWidth={3} />
            </Button>
            <Button
              size="icon-xs"
              variant="ghost"
              onClick={(e) => {
                e.stopPropagation()
                handleDelete(node.id)
              }}
              className="border border-red-500/20 hover:border-red-500 hover:bg-red-500/10 hover:text-red-600 dark:hover:text-red-400"
            >
              <Trash className="size-3" strokeWidth={3} />
            </Button>
          </div>
        </div>

        {isExpanded && hasChildren && (
          <div className="mt-1 space-y-1">
            {node.children.map((child) => renderNode(child))}
          </div>
        )}
      </div>
    )
  }

  if (error) {
    return (
      <div className="p-6 border-2 border-red-500 rounded-lg bg-red-50 dark:bg-red-950/20">
        <p className="text-red-600 dark:text-red-400 font-bold">
          오류: {error}
        </p>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between pb-4 border-b-4 border-black dark:border-white">
        <h2 className="text-3xl font-black tracking-tighter">
          예산 카테고리
        </h2>
        <Button
          onClick={handleCreate}
          disabled={loading}
          className="bg-black text-white dark:bg-white dark:text-black font-bold border-2 border-black dark:border-white shadow-[4px_4px_0px_0px_rgba(0,0,0,0.3)] dark:shadow-[4px_4px_0px_0px_rgba(255,255,255,0.3)] hover:shadow-[2px_2px_0px_0px_rgba(0,0,0,0.3)] dark:hover:shadow-[2px_2px_0px_0px_rgba(255,255,255,0.3)] hover:translate-x-[2px] hover:translate-y-[2px] transition-all"
        >
          <Plus className="size-4" strokeWidth={3} />
          새 카테고리
        </Button>
      </div>

      {loading && !categories.length ? (
        <div className="flex items-center justify-center py-16">
          <div className="flex flex-col items-center gap-4">
            <div className="size-12 border-4 border-black dark:border-white border-t-transparent dark:border-t-transparent rounded-full animate-spin" />
            <p className="text-sm font-bold uppercase tracking-widest">
              로딩 중...
            </p>
          </div>
        </div>
      ) : categories.length === 0 ? (
        <div className="flex items-center justify-center py-16 border-4 border-dashed border-black/20 dark:border-white/20 rounded-lg">
          <div className="text-center">
            <Folder
              className="size-16 mx-auto mb-4 text-black/20 dark:text-white/20"
              strokeWidth={2}
            />
            <p className="text-lg font-bold text-black/50 dark:text-white/50">
              카테고리가 없습니다
            </p>
            <p className="text-sm font-semibold text-black/40 dark:text-white/40 mt-2">
              새 카테고리를 추가해보세요
            </p>
          </div>
        </div>
      ) : (
        <div className="space-y-1 p-4 border-2 border-black dark:border-white rounded-lg bg-gradient-to-br from-black/[0.02] to-black/[0.05] dark:from-white/[0.02] dark:to-white/[0.05]">
          {treeData.map((node) => renderNode(node))}
        </div>
      )}

      <CategoryForm
        open={formOpen}
        onClose={() => setFormOpen(false)}
        onSubmit={handleFormSubmit}
        categories={categories}
        initialData={
          editingCategory
            ? {
                id: editingCategory.id,
                name: editingCategory.name,
                code: editingCategory.code,
                parentId: editingCategory.parentId,
              }
            : undefined
        }
        mode={formMode}
      />
    </div>
  )
}

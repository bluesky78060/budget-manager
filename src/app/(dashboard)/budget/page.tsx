"use client"

import * as React from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Progress } from "@/components/ui/progress"
import { DataTable, DataTableColumn, DataTableAction } from "@/components/shared/DataTable"
import { CategoryTree } from "@/components/category/CategoryTree"
import { BudgetForm } from "@/components/budget/BudgetForm"
import { BudgetStatusBadge } from "@/components/budget/BudgetStatusBadge"
import { useBudgets, Budget, BudgetFormData } from "@/hooks/useBudgets"
import type { BudgetStatus } from "@/types"
import {
  Plus,
  TrendingUp,
  Wallet,
  Receipt,
  PiggyBank,
  Edit,
  Trash2,
  SendHorizontal,
  Filter,
} from "lucide-react"
import { cn } from "@/lib/utils"
import type { CategoryNode } from "@/components/category/CategoryTree"

export default function BudgetPage() {
  const {
    budgets,
    loading,
    createBudget,
    updateBudget,
    deleteBudget,
    updateStatus,
  } = useBudgets()

  const [formOpen, setFormOpen] = React.useState(false)
  const [editingBudget, setEditingBudget] = React.useState<Budget | null>(null)
  const [selectedCategoryId, setSelectedCategoryId] = React.useState<string>()

  // Filters
  const [filterYear, setFilterYear] = React.useState<number>(new Date().getFullYear())
  const [filterQuarter, setFilterQuarter] = React.useState<number | "annual" | "all">("all")
  const [filterStatus, setFilterStatus] = React.useState<BudgetStatus | "all">("all")

  // Mock category tree data
  const categoryTree: CategoryNode[] = [
    {
      id: "cat1",
      name: "인건비",
      code: "100",
      budgetAmount: 200000000,
      spentAmount: 120000000,
      children: [
        {
          id: "cat1-1",
          name: "급여",
          code: "110",
          budgetAmount: 150000000,
          spentAmount: 90000000,
        },
        {
          id: "cat1-2",
          name: "상여금",
          code: "120",
          budgetAmount: 50000000,
          spentAmount: 30000000,
        },
      ],
    },
    {
      id: "cat2",
      name: "운영비",
      code: "200",
      budgetAmount: 100000000,
      spentAmount: 85000000,
      children: [
        {
          id: "cat2-1",
          name: "임차료",
          code: "210",
          budgetAmount: 60000000,
          spentAmount: 50000000,
        },
        {
          id: "cat2-2",
          name: "수도광열비",
          code: "220",
          budgetAmount: 40000000,
          spentAmount: 35000000,
        },
      ],
    },
    {
      id: "cat3",
      name: "사업비",
      code: "300",
      budgetAmount: 300000000,
      spentAmount: 135000000,
    },
  ]

  // Flatten categories for form
  const flatCategories = React.useMemo(() => {
    const flatten = (nodes: CategoryNode[]): Array<{ id: string; name: string; code: string }> => {
      return nodes.flatMap(node => [
        { id: node.id, name: node.name, code: node.code },
        ...(node.children ? flatten(node.children) : [])
      ])
    }
    return flatten(categoryTree)
  }, [])

  // Filter budgets
  const filteredBudgets = React.useMemo(() => {
    return budgets.filter(budget => {
      if (budget.year !== filterYear) return false
      if (filterQuarter !== "all") {
        if (filterQuarter === "annual" && budget.quarter !== null) return false
        if (filterQuarter !== "annual" && budget.quarter !== filterQuarter) return false
      }
      if (filterStatus !== "all" && budget.status !== filterStatus) return false
      return true
    })
  }, [budgets, filterYear, filterQuarter, filterStatus])

  // Calculate summary
  const summary = React.useMemo(() => {
    const total = filteredBudgets.reduce((sum, b) => sum + Number(b.amount), 0)
    const spent = filteredBudgets.reduce((sum, b) => sum + Number(b.spentAmount), 0)
    const remaining = total - spent
    const rate = total > 0 ? (spent / total) * 100 : 0

    return { total, spent, remaining, rate }
  }, [filteredBudgets])

  // Table columns
  const columns: DataTableColumn<Budget>[] = [
    {
      accessor: "categoryCode",
      header: "코드",
      width: "80px",
      cell: (value) => (
        <span className="font-mono text-xs bg-muted/50 px-2 py-1 rounded">
          {String(value)}
        </span>
      ),
    },
    {
      accessor: "categoryName",
      header: "항목",
      width: "200px",
      cell: (value) => (
        <span className="font-medium">{String(value)}</span>
      ),
    },
    {
      accessor: "amount",
      header: "예산액",
      width: "140px",
      cell: (value) => (
        <span className="font-mono text-sm">
          ₩{Number(value).toLocaleString()}
        </span>
      ),
    },
    {
      accessor: "spentAmount",
      header: "집행액",
      width: "140px",
      cell: (value) => (
        <span className="font-mono text-sm text-muted-foreground">
          ₩{Number(value).toLocaleString()}
        </span>
      ),
    },
    {
      accessor: "id",
      header: "잔액",
      width: "140px",
      cell: (_, row) => {
        const remaining = Number(row.amount) - Number(row.spentAmount)
        return (
          <span className={cn(
            "font-mono text-sm font-medium",
            remaining < 0 ? "text-rose-600" : "text-emerald-600"
          )}>
            ₩{remaining.toLocaleString()}
          </span>
        )
      },
    },
    {
      accessor: "id",
      header: "집행률",
      width: "200px",
      cell: (_, row) => {
        const rate = Number(row.amount) > 0
          ? (Number(row.spentAmount) / Number(row.amount)) * 100
          : 0

        return (
          <div className="space-y-1">
            <div className="flex items-center justify-between gap-2">
              <Progress
                value={Math.min(rate, 100)}
                className={cn(
                  "flex-1 h-2",
                  rate > 100 && "[&>div]:bg-rose-500",
                  rate > 90 && rate <= 100 && "[&>div]:bg-amber-500",
                  rate <= 90 && "[&>div]:bg-emerald-500"
                )}
              />
              <span className={cn(
                "font-mono text-xs font-medium min-w-12 text-right",
                rate > 100 ? "text-rose-600" :
                rate > 90 ? "text-amber-600" :
                "text-emerald-600"
              )}>
                {rate.toFixed(1)}%
              </span>
            </div>
          </div>
        )
      },
    },
    {
      accessor: "status",
      header: "상태",
      width: "120px",
      cell: (value) => <BudgetStatusBadge status={value as BudgetStatus} />,
    },
  ]

  // Table actions
  const actions: DataTableAction<Budget>[] = [
    {
      label: "수정",
      icon: <Edit className="size-3.5" />,
      variant: "ghost",
      onClick: (row) => {
        setEditingBudget(row)
        setFormOpen(true)
      },
    },
    {
      label: "승인요청",
      icon: <SendHorizontal className="size-3.5" />,
      variant: "outline",
      onClick: (row) => {
        updateStatus(row.id, "PENDING")
      },
      show: (row) => row.status === "DRAFT",
    },
    {
      label: "삭제",
      icon: <Trash2 className="size-3.5" />,
      variant: "destructive",
      onClick: (row) => {
        if (confirm(`"${row.categoryName}" 예산을 삭제하시겠습니까?`)) {
          deleteBudget(row.id)
        }
      },
    },
  ]

  const handleFormSubmit = async (data: BudgetFormData) => {
    if (editingBudget) {
      await updateBudget(editingBudget.id, data)
    } else {
      await createBudget(data)
    }
    setEditingBudget(null)
  }

  const handleFormClose = (open: boolean) => {
    setFormOpen(open)
    if (!open) {
      setEditingBudget(null)
    }
  }

  // Summary stats
  const stats = [
    {
      title: "총 예산",
      value: summary.total,
      icon: Wallet,
    },
    {
      title: "총 집행",
      value: summary.spent,
      icon: Receipt,
    },
    {
      title: "잔액",
      value: summary.remaining,
      icon: PiggyBank,
    },
    {
      title: "평균 집행률",
      value: `${summary.rate.toFixed(1)}%`,
      icon: TrendingUp,
    },
  ]

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat, index) => {
          const Icon = stat.icon
          return (
            <Card
              key={stat.title}
              className="p-5 bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-800 dark:to-slate-900 border border-slate-200 dark:border-slate-700 shadow-sm hover:shadow-md transition-shadow"
              style={{
                animationDelay: `${index * 100}ms`,
              }}
            >
              <CardHeader className="flex flex-row items-center justify-between pb-2 p-0 mb-3">
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  {stat.title}
                </p>
                <div className="p-2.5 bg-slate-200 dark:bg-slate-700 rounded-lg">
                  <Icon className="h-4 w-4 text-slate-700 dark:text-slate-300" />
                </div>
              </CardHeader>
              <CardContent className="p-0">
                <p className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                  {typeof stat.value === "number"
                    ? `₩${stat.value.toLocaleString()}`
                    : stat.value}
                </p>
              </CardContent>
            </Card>
          )
        })}
      </div>

      {/* Main Content */}
      <div className="grid gap-6 lg:grid-cols-[320px_1fr]">
        {/* Left Panel: Category Tree */}
        <Card className="h-fit lg:sticky lg:top-6 border-slate-200 dark:border-slate-800">
          <CardHeader>
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <div className="h-8 w-1 rounded-full bg-slate-400 dark:bg-slate-600" />
              예산항목
            </CardTitle>
          </CardHeader>
          <CardContent className="px-2">
            <CategoryTree
              categories={categoryTree}
              selectedId={selectedCategoryId}
              onSelect={(category) => setSelectedCategoryId(category.id)}
            />
          </CardContent>
        </Card>

        {/* Right Panel: Budget Table */}
        <div className="space-y-4">
          {/* Filters and Actions */}
          <Card className="bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800">
            <CardContent className="pt-6">
              <div className="flex flex-wrap items-center gap-3">
                <div className="flex items-center gap-2">
                  <Filter className="size-4 text-muted-foreground" />
                  <span className="text-sm font-medium text-muted-foreground">필터:</span>
                </div>

                <Select
                  value={String(filterYear)}
                  onValueChange={(value) => setFilterYear(Number(value))}
                >
                  <SelectTrigger className="w-[120px]">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Array.from({ length: 5 }, (_, i) => new Date().getFullYear() - 1 + i).map((year) => (
                      <SelectItem key={year} value={String(year)}>
                        {year}년
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <Select
                  value={String(filterQuarter)}
                  onValueChange={(value) =>
                    setFilterQuarter(value === "all" ? "all" : value === "annual" ? "annual" : Number(value))
                  }
                >
                  <SelectTrigger className="w-[120px]">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">전체</SelectItem>
                    <SelectItem value="annual">연간</SelectItem>
                    <SelectItem value="1">1분기</SelectItem>
                    <SelectItem value="2">2분기</SelectItem>
                    <SelectItem value="3">3분기</SelectItem>
                    <SelectItem value="4">4분기</SelectItem>
                  </SelectContent>
                </Select>

                <Select
                  value={filterStatus}
                  onValueChange={(value) =>
                    setFilterStatus(value as BudgetStatus | "all")
                  }
                >
                  <SelectTrigger className="w-[140px]">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">전체 상태</SelectItem>
                    <SelectItem value="DRAFT">작성중</SelectItem>
                    <SelectItem value="PENDING">검토대기</SelectItem>
                    <SelectItem value="APPROVED">승인</SelectItem>
                    <SelectItem value="REJECTED">반려</SelectItem>
                  </SelectContent>
                </Select>

                <div className="ml-auto">
                  <Button onClick={() => setFormOpen(true)}>
                    <Plus className="mr-2 size-4" />
                    예산 등록
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Budget Table */}
          <Card className="border-slate-200 dark:border-slate-800">
            <CardHeader>
              <CardTitle className="text-sm font-medium flex items-center gap-2">
                <div className="h-8 w-1 rounded-full bg-slate-400 dark:bg-slate-600" />
                예산 목록
              </CardTitle>
            </CardHeader>
            <CardContent>
              <DataTable
                data={filteredBudgets}
                columns={columns}
                actions={actions}
                loading={loading}
                searchable
                searchPlaceholder="항목명 또는 코드 검색..."
                searchKeys={["categoryName", "categoryCode"]}
                pageSize={10}
                emptyState={
                  <div className="text-center space-y-3 py-8">
                    <div className="mx-auto w-16 h-16 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center">
                      <Wallet className="size-8 text-slate-400 dark:text-slate-600" />
                    </div>
                    <div>
                      <p className="text-sm font-medium">등록된 예산이 없습니다</p>
                      <p className="text-xs text-muted-foreground mt-1">
                        새로운 예산을 등록해보세요
                      </p>
                    </div>
                    <Button
                      onClick={() => setFormOpen(true)}
                      variant="outline"
                      size="sm"
                    >
                      <Plus className="mr-2 size-4" />
                      예산 등록
                    </Button>
                  </div>
                }
              />
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Budget Form Dialog */}
      <BudgetForm
        open={formOpen}
        onOpenChange={handleFormClose}
        onSubmit={handleFormSubmit}
        budget={editingBudget}
        categories={flatCategories}
      />
    </div>
  )
}

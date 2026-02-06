"use client"

import * as React from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Search, X, Filter, Calendar } from "lucide-react"
import type { ExpenseStatus, ExpenseFilter } from "@/types"

interface ExpenseFiltersProps {
  filters: ExpenseFilter
  onFiltersChange: (filters: ExpenseFilter) => void
  categories?: Array<{ id: string; name: string; code: string }>
}

const statusOptions: Array<{ value: ExpenseStatus; label: string }> = [
  { value: "PENDING", label: "검토대기" },
  { value: "APPROVED", label: "승인" },
  { value: "REJECTED", label: "반려" },
  { value: "PAID", label: "지급완료" },
]

export function ExpenseFilters({
  filters,
  onFiltersChange,
  categories = [],
}: ExpenseFiltersProps) {
  const [searchTerm, setSearchTerm] = React.useState("")

  const handleStatusToggle = (status: ExpenseStatus) => {
    const currentStatuses = filters.status ? [filters.status] : []
    const newStatus = currentStatuses.includes(status)
      ? undefined
      : status

    onFiltersChange({
      ...filters,
      status: newStatus,
    })
  }

  const handleCategoryChange = (categoryId: string) => {
    onFiltersChange({
      ...filters,
      categoryId: categoryId === "all" ? undefined : categoryId,
    })
  }

  const handleUrgentToggle = () => {
    onFiltersChange({
      ...filters,
      isUrgent: filters.isUrgent ? undefined : true,
    })
  }

  const clearFilters = () => {
    setSearchTerm("")
    onFiltersChange({})
  }

  const activeFilterCount = Object.values(filters).filter(Boolean).length

  return (
    <Card className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Filter className="size-5 text-muted-foreground" />
          <h3 className="font-semibold text-lg">필터</h3>
          {activeFilterCount > 0 && (
            <Badge variant="secondary" className="ml-2">
              {activeFilterCount}
            </Badge>
          )}
        </div>
        {activeFilterCount > 0 && (
          <Button
            variant="ghost"
            size="sm"
            onClick={clearFilters}
            className="text-muted-foreground hover:text-foreground"
          >
            <X className="size-4 mr-1" />
            초기화
          </Button>
        )}
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
        <Input
          placeholder="제목이나 설명으로 검색..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="pl-10"
        />
      </div>

      {/* Status Filters - Multi-select buttons */}
      <div className="space-y-3">
        <label className="font-mono text-xs uppercase tracking-wider text-muted-foreground">
          상태
        </label>
        <div className="flex flex-wrap gap-2">
          {statusOptions.map((option) => {
            const isActive = filters.status === option.value
            return (
              <Button
                key={option.value}
                variant={isActive ? "default" : "outline"}
                size="sm"
                onClick={() => handleStatusToggle(option.value)}
                className={`
                  transition-all
                  ${isActive
                    ? "bg-violet-600 hover:bg-violet-700 text-white shadow-lg shadow-violet-500/30"
                    : "hover:border-violet-300"
                  }
                `}
              >
                {option.label}
              </Button>
            )
          })}
        </div>
      </div>

      {/* Category Filter */}
      <div className="space-y-3">
        <label className="font-mono text-xs uppercase tracking-wider text-muted-foreground">
          예산항목
        </label>
        <Select
          value={filters.categoryId || "all"}
          onValueChange={handleCategoryChange}
        >
          <SelectTrigger>
            <SelectValue placeholder="전체" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">전체</SelectItem>
            {categories.map((category) => (
              <SelectItem key={category.id} value={category.id}>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs text-muted-foreground">
                    {category.code}
                  </span>
                  <span>{category.name}</span>
                </div>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Urgent Filter */}
      <div className="space-y-3">
        <label className="font-mono text-xs uppercase tracking-wider text-muted-foreground">
          긴급 여부
        </label>
        <Button
          variant={filters.isUrgent ? "default" : "outline"}
          size="sm"
          onClick={handleUrgentToggle}
          className={`
            w-full transition-all
            ${filters.isUrgent
              ? "bg-rose-600 hover:bg-rose-700 text-white shadow-lg shadow-rose-500/30"
              : "hover:border-rose-300"
            }
          `}
        >
          긴급 요청만 보기
        </Button>
      </div>

      {/* Date Range - Placeholder for future implementation */}
      <div className="space-y-3">
        <label className="font-mono text-xs uppercase tracking-wider text-muted-foreground">
          기간
        </label>
        <Button
          variant="outline"
          size="sm"
          className="w-full justify-start text-muted-foreground"
          disabled
        >
          <Calendar className="size-4 mr-2" />
          날짜 범위 선택
        </Button>
        <p className="text-xs text-muted-foreground">
          날짜 필터는 곧 추가됩니다
        </p>
      </div>
    </Card>
  )
}

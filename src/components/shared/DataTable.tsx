"use client"

import * as React from "react"
import {
  ChevronLeft,
  ChevronRight,
  ChevronsUpDown,
  Search,
  X,
} from "lucide-react"
import { cn } from "@/lib/utils"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

// Type definitions
export interface DataTableColumn<T> {
  accessor: keyof T | string
  header: string
  cell?: (value: unknown, row: T, index: number) => React.ReactNode
  sortable?: boolean
  width?: string
  className?: string
  headerClassName?: string
}

export interface DataTableAction<T> {
  label: string
  onClick: (row: T, index: number) => void
  icon?: React.ReactNode
  variant?: "default" | "destructive" | "outline" | "ghost"
  show?: (row: T) => boolean
}

export interface DataTableProps<T> {
  data: T[]
  columns: DataTableColumn<T>[]

  // Pagination
  pageSize?: number
  pageSizeOptions?: number[]
  showPagination?: boolean

  // Search
  searchable?: boolean
  searchPlaceholder?: string
  searchKeys?: (keyof T)[]

  // Selection
  selectable?: boolean
  selectedRows?: Set<number>
  onSelectionChange?: (selectedIndices: Set<number>) => void

  // Actions
  actions?: DataTableAction<T>[]

  // Row interaction
  onRowClick?: (row: T, index: number) => void

  // Empty state
  emptyState?: React.ReactNode

  // Loading
  loading?: boolean
  loadingRows?: number

  // Styling
  className?: string
  rowClassName?: string | ((row: T, index: number) => string)

  // Initial state
  defaultSortKey?: keyof T
  defaultSortDirection?: "asc" | "desc"
}

function getValue<T>(row: T, accessor: keyof T | string): unknown {
  if (typeof accessor === "string" && accessor.includes(".")) {
    // Support nested accessors like "user.name"
    return accessor.split(".").reduce((obj: Record<string, unknown> | undefined, key) => obj?.[key] as Record<string, unknown> | undefined, row as unknown as Record<string, unknown>)
  }
  return row[accessor as keyof T]
}

export function DataTable<T>({
  data,
  columns,
  pageSize = 10,
  pageSizeOptions = [10, 20, 50, 100],
  showPagination = true,
  searchable = false,
  searchPlaceholder = "검색...",
  searchKeys,
  selectable = false,
  selectedRows: controlledSelectedRows,
  onSelectionChange,
  actions,
  onRowClick,
  emptyState,
  loading = false,
  loadingRows = 5,
  className,
  rowClassName,
  defaultSortKey,
  defaultSortDirection = "asc",
}: DataTableProps<T>) {
  // State
  const [currentPage, setCurrentPage] = React.useState(1)
  const [currentPageSize, setCurrentPageSize] = React.useState(pageSize)
  const [searchQuery, setSearchQuery] = React.useState("")
  const [internalSelectedRows, setInternalSelectedRows] = React.useState<
    Set<number>
  >(new Set())
  const [sortKey, setSortKey] = React.useState<keyof T | string | null>(
    defaultSortKey || null
  )
  const [sortDirection, setSortDirection] = React.useState<"asc" | "desc">(
    defaultSortDirection
  )

  const selectedRows = controlledSelectedRows ?? internalSelectedRows
  const setSelectedRows = onSelectionChange
    ? (newSelection: Set<number>) => {
        setInternalSelectedRows(newSelection)
        onSelectionChange(newSelection)
      }
    : setInternalSelectedRows

  // Filter data
  const filteredData = React.useMemo(() => {
    if (!searchQuery.trim()) return data

    return data.filter((row, index) => {
      // If searchKeys provided, only search those fields
      const keysToSearch =
        searchKeys || (Object.keys(row || {}) as (keyof T)[])

      return keysToSearch.some((key) => {
        const value = getValue(row, key as string)
        return String(value || "")
          .toLowerCase()
          .includes(searchQuery.toLowerCase())
      })
    })
  }, [data, searchQuery, searchKeys])

  // Sort data
  const sortedData = React.useMemo(() => {
    if (!sortKey) return filteredData

    return [...filteredData].sort((a, b) => {
      const aVal = getValue(a, sortKey)
      const bVal = getValue(b, sortKey)

      // Handle nullish values
      if (aVal == null && bVal == null) return 0
      if (aVal == null) return 1
      if (bVal == null) return -1

      let comparison = 0

      // Number comparison
      if (typeof aVal === "number" && typeof bVal === "number") {
        comparison = aVal - bVal
      }
      // String comparison
      else if (typeof aVal === "string" && typeof bVal === "string") {
        comparison = aVal.localeCompare(bVal, "ko")
      }
      // Date comparison
      else if (aVal instanceof Date && bVal instanceof Date) {
        comparison = aVal.getTime() - bVal.getTime()
      }
      // Fallback to string comparison
      else {
        comparison = String(aVal).localeCompare(String(bVal), "ko")
      }

      return sortDirection === "asc" ? comparison : -comparison
    })
  }, [filteredData, sortKey, sortDirection])

  // Paginate data
  const paginatedData = React.useMemo(() => {
    if (!showPagination) return sortedData

    const start = (currentPage - 1) * currentPageSize
    return sortedData.slice(start, start + currentPageSize)
  }, [sortedData, currentPage, currentPageSize, showPagination])

  const totalPages = Math.ceil(sortedData.length / currentPageSize)

  // Reset to page 1 when filters change
  React.useEffect(() => {
    setCurrentPage(1)
  }, [searchQuery, currentPageSize])

  // Handlers
  const handleSort = (key: keyof T | string) => {
    const column = columns.find((col) => col.accessor === key)
    if (column?.sortable === false) return

    if (sortKey === key) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc")
    } else {
      setSortKey(key)
      setSortDirection("asc")
    }
  }

  const handleSelectAll = () => {
    if (selectedRows.size === paginatedData.length) {
      setSelectedRows(new Set())
    } else {
      const indices = paginatedData.map((_, idx) =>
        (currentPage - 1) * currentPageSize + idx
      )
      setSelectedRows(new Set(indices))
    }
  }

  const handleSelectRow = (index: number) => {
    const newSelection = new Set(selectedRows)
    if (newSelection.has(index)) {
      newSelection.delete(index)
    } else {
      newSelection.add(index)
    }
    setSelectedRows(newSelection)
  }

  const isAllSelected =
    paginatedData.length > 0 && selectedRows.size === paginatedData.length

  // Loading skeleton
  if (loading) {
    return (
      <div className={cn("space-y-4", className)}>
        {searchable && (
          <div className="relative w-full max-w-sm">
            <div className="h-9 bg-muted/30 rounded-md animate-pulse" />
          </div>
        )}
        <div className="border rounded-lg overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow>
                {selectable && (
                  <TableHead className="w-12">
                    <div className="size-4 bg-muted/30 rounded animate-pulse" />
                  </TableHead>
                )}
                {columns.map((col, idx) => (
                  <TableHead key={idx} style={{ width: col.width }}>
                    <div className="h-4 bg-muted/30 rounded animate-pulse w-20" />
                  </TableHead>
                ))}
                {actions && actions.length > 0 && (
                  <TableHead className="w-24">
                    <div className="h-4 bg-muted/30 rounded animate-pulse w-16" />
                  </TableHead>
                )}
              </TableRow>
            </TableHeader>
            <TableBody>
              {Array.from({ length: loadingRows }).map((_, idx) => (
                <TableRow key={idx}>
                  {selectable && (
                    <TableCell>
                      <div className="size-4 bg-muted/20 rounded animate-pulse" />
                    </TableCell>
                  )}
                  {columns.map((_, colIdx) => (
                    <TableCell key={colIdx}>
                      <div className="h-4 bg-muted/20 rounded animate-pulse" />
                    </TableCell>
                  ))}
                  {actions && actions.length > 0 && (
                    <TableCell>
                      <div className="h-8 bg-muted/20 rounded animate-pulse w-20" />
                    </TableCell>
                  )}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </div>
    )
  }

  // Empty state
  if (paginatedData.length === 0) {
    return (
      <div className={cn("space-y-4", className)}>
        {searchable && (
          <div className="relative w-full max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
            <Input
              placeholder={searchPlaceholder}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9 pr-9"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
              >
                <X className="size-4" />
              </button>
            )}
          </div>
        )}
        <div className="border rounded-lg p-12 flex items-center justify-center">
          {emptyState || (
            <div className="text-center space-y-2">
              <p className="text-muted-foreground text-sm">
                {searchQuery ? "검색 결과가 없습니다" : "데이터가 없습니다"}
              </p>
              {searchQuery && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setSearchQuery("")}
                >
                  검색 초기화
                </Button>
              )}
            </div>
          )}
        </div>
      </div>
    )
  }

  return (
    <div className={cn("space-y-4", className)}>
      {/* Search bar */}
      {searchable && (
        <div className="relative w-full max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground pointer-events-none" />
          <Input
            placeholder={searchPlaceholder}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9 pr-9"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
            >
              <X className="size-4" />
            </button>
          )}
        </div>
      )}

      {/* Table */}
      <div className="border rounded-lg overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              {/* Selection column */}
              {selectable && (
                <TableHead className="w-12">
                  <input
                    type="checkbox"
                    checked={isAllSelected}
                    onChange={handleSelectAll}
                    className="size-4 rounded border-input cursor-pointer"
                    aria-label="모두 선택"
                  />
                </TableHead>
              )}

              {/* Data columns */}
              {columns.map((column) => {
                const isSortable = column.sortable !== false
                const isCurrentSort = sortKey === column.accessor

                return (
                  <TableHead
                    key={String(column.accessor)}
                    style={{ width: column.width }}
                    className={cn(column.headerClassName)}
                  >
                    {isSortable ? (
                      <button
                        onClick={() => handleSort(column.accessor)}
                        className="flex items-center gap-2 hover:text-foreground transition-colors group w-full text-left"
                      >
                        <span>{column.header}</span>
                        <ChevronsUpDown
                          className={cn(
                            "size-4 transition-all",
                            isCurrentSort
                              ? "text-foreground"
                              : "text-muted-foreground/50 group-hover:text-muted-foreground"
                          )}
                          style={{
                            transform: isCurrentSort
                              ? sortDirection === "desc"
                                ? "rotate(180deg)"
                                : "rotate(0deg)"
                              : undefined,
                          }}
                        />
                      </button>
                    ) : (
                      <span>{column.header}</span>
                    )}
                  </TableHead>
                )
              })}

              {/* Actions column */}
              {actions && actions.length > 0 && (
                <TableHead className="w-24 text-right">작업</TableHead>
              )}
            </TableRow>
          </TableHeader>

          <TableBody>
            {paginatedData.map((row, idx) => {
              const globalIndex = (currentPage - 1) * currentPageSize + idx
              const isSelected = selectedRows.has(globalIndex)
              const rowClass =
                typeof rowClassName === "function"
                  ? rowClassName(row, globalIndex)
                  : rowClassName

              return (
                <TableRow
                  key={globalIndex}
                  data-state={isSelected ? "selected" : undefined}
                  onClick={(e) => {
                    // Don't trigger row click when clicking on action buttons
                    if (
                      (e.target as HTMLElement).closest(
                        "[data-action-button]"
                      ) ||
                      (e.target as HTMLElement).closest(
                        'input[type="checkbox"]'
                      )
                    ) {
                      return
                    }
                    onRowClick?.(row, globalIndex)
                  }}
                  className={cn(
                    onRowClick && "cursor-pointer",
                    rowClass
                  )}
                >
                  {/* Selection cell */}
                  {selectable && (
                    <TableCell>
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => handleSelectRow(globalIndex)}
                        className="size-4 rounded border-input cursor-pointer"
                        aria-label={`행 ${globalIndex + 1} 선택`}
                      />
                    </TableCell>
                  )}

                  {/* Data cells */}
                  {columns.map((column) => {
                    const value = getValue(row, column.accessor)
                    const cellContent = column.cell
                      ? column.cell(value, row, globalIndex)
                      : String(value ?? "")

                    return (
                      <TableCell
                        key={String(column.accessor)}
                        className={cn(column.className)}
                      >
                        {cellContent}
                      </TableCell>
                    )
                  })}

                  {/* Actions cell */}
                  {actions && actions.length > 0 && (
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-2">
                        {actions.map((action, actionIdx) => {
                          if (action.show && !action.show(row)) return null

                          return (
                            <Button
                              key={actionIdx}
                              size="xs"
                              variant={action.variant || "ghost"}
                              onClick={(e) => {
                                e.stopPropagation()
                                action.onClick(row, globalIndex)
                              }}
                              data-action-button
                            >
                              {action.icon}
                              {action.label}
                            </Button>
                          )
                        })}
                      </div>
                    </TableCell>
                  )}
                </TableRow>
              )
            })}
          </TableBody>
        </Table>
      </div>

      {/* Pagination */}
      {showPagination && totalPages > 1 && (
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <span>
              {sortedData.length}개 중 {(currentPage - 1) * currentPageSize + 1}
              -
              {Math.min(currentPage * currentPageSize, sortedData.length)}
            </span>
            {selectedRows.size > 0 && (
              <span className="text-foreground font-medium">
                ({selectedRows.size}개 선택됨)
              </span>
            )}
          </div>

          <div className="flex items-center gap-6">
            {/* Page size selector */}
            <div className="flex items-center gap-2">
              <Select
                value={String(currentPageSize)}
                onValueChange={(value) => setCurrentPageSize(Number(value))}
              >
                <SelectTrigger size="sm" className="w-fit gap-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {pageSizeOptions.map((size) => (
                    <SelectItem key={size} value={String(size)}>
                      {size}개씩 보기
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Page navigation */}
            <div className="flex items-center gap-2">
              <Button
                size="sm"
                variant="outline"
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={currentPage === 1}
              >
                <ChevronLeft className="size-4" />
                이전
              </Button>

              <span className="text-sm text-muted-foreground min-w-20 text-center">
                {currentPage} / {totalPages}
              </span>

              <Button
                size="sm"
                variant="outline"
                onClick={() =>
                  setCurrentPage((p) => Math.min(totalPages, p + 1))
                }
                disabled={currentPage === totalPages}
              >
                다음
                <ChevronRight className="size-4" />
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

"use client"

import * as React from "react"
import { ChevronRight, ChevronDown, FolderOpen, Folder } from "lucide-react"
import { cn } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"

export interface CategoryNode {
  id: string
  name: string
  code: string
  children?: CategoryNode[]
  budgetAmount?: number
  spentAmount?: number
}

interface CategoryTreeProps {
  categories: CategoryNode[]
  selectedId?: string
  onSelect?: (category: CategoryNode) => void
  className?: string
}

interface TreeNodeProps {
  node: CategoryNode
  level: number
  selectedId?: string
  onSelect?: (category: CategoryNode) => void
}

function TreeNode({ node, level, selectedId, onSelect }: TreeNodeProps) {
  const [isExpanded, setIsExpanded] = React.useState(level === 0)
  const hasChildren = node.children && node.children.length > 0
  const isSelected = selectedId === node.id

  const executionRate = node.budgetAmount
    ? Math.round(((node.spentAmount || 0) / node.budgetAmount) * 100)
    : 0

  return (
    <div>
      <button
        onClick={() => {
          if (hasChildren) {
            setIsExpanded(!isExpanded)
          }
          onSelect?.(node)
        }}
        className={cn(
          "w-full flex items-center gap-2 px-3 py-2 text-sm transition-all rounded-md group",
          "hover:bg-gradient-to-r hover:from-violet-500/5 hover:to-transparent",
          isSelected && "bg-gradient-to-r from-violet-500/10 to-transparent border-l-2 border-violet-500"
        )}
        style={{ paddingLeft: `${level * 1.5 + 0.75}rem` }}
      >
        {/* Expand/collapse icon */}
        {hasChildren ? (
          isExpanded ? (
            <ChevronDown className="size-4 text-muted-foreground shrink-0 transition-transform" />
          ) : (
            <ChevronRight className="size-4 text-muted-foreground shrink-0 transition-transform" />
          )
        ) : (
          <div className="size-4 shrink-0" />
        )}

        {/* Folder icon */}
        {hasChildren ? (
          isExpanded ? (
            <FolderOpen className="size-4 text-violet-500 shrink-0" />
          ) : (
            <Folder className="size-4 text-violet-400/70 shrink-0" />
          )
        ) : (
          <div className="size-1.5 rounded-full bg-gradient-to-br from-violet-400 to-indigo-500 shrink-0" />
        )}

        {/* Category name */}
        <span className={cn(
          "flex-1 text-left font-medium truncate transition-colors",
          isSelected ? "text-foreground" : "text-muted-foreground group-hover:text-foreground"
        )}>
          {node.name}
        </span>

        {/* Code badge */}
        <Badge
          variant="outline"
          className="font-mono text-[10px] px-1.5 py-0 h-5 bg-muted/50"
        >
          {node.code}
        </Badge>

        {/* Execution rate badge */}
        {node.budgetAmount && node.budgetAmount > 0 && (
          <Badge
            className={cn(
              "font-mono text-[10px] px-1.5 py-0 h-5 shrink-0",
              executionRate > 90 ? "bg-rose-500/10 text-rose-700 dark:text-rose-400" :
              executionRate > 70 ? "bg-amber-500/10 text-amber-700 dark:text-amber-400" :
              "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"
            )}
          >
            {executionRate}%
          </Badge>
        )}
      </button>

      {/* Children */}
      {hasChildren && isExpanded && (
        <div className="space-y-0.5">
          {node.children!.map((child) => (
            <TreeNode
              key={child.id}
              node={child}
              level={level + 1}
              selectedId={selectedId}
              onSelect={onSelect}
            />
          ))}
        </div>
      )}
    </div>
  )
}

export function CategoryTree({
  categories,
  selectedId,
  onSelect,
  className
}: CategoryTreeProps) {
  return (
    <div className={cn("space-y-0.5", className)}>
      {categories.map((category) => (
        <TreeNode
          key={category.id}
          node={category}
          level={0}
          selectedId={selectedId}
          onSelect={onSelect}
        />
      ))}
    </div>
  )
}

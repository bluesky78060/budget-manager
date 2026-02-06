"use client"

import { ExpenseStatusBadge } from "./ExpenseStatusBadge"
import { cn, formatCurrency } from "@/lib/utils"
import { Calendar, User, AlertCircle, Paperclip, Tag } from "lucide-react"
import type { Expense } from "@/hooks/useExpenses"
import { format } from "date-fns"
import { ko } from "date-fns/locale"

interface ExpenseCardProps {
  expense: Expense
  onClick?: () => void
}

export function ExpenseCard({ expense, onClick }: ExpenseCardProps) {
  return (
    <div
      role="button"
      tabIndex={0}
      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onClick?.() } }}
      className={cn(
        "group relative overflow-hidden rounded-xl border-2 bg-white dark:bg-slate-950 p-6 shadow-sm cursor-pointer transition-all hover:shadow-lg",
        expense.isUrgent
          ? "border-rose-200 bg-gradient-to-br from-rose-50/50 to-white dark:from-rose-950/20 dark:to-slate-950"
          : "border-slate-200 dark:border-slate-700 hover:border-violet-200 dark:hover:border-violet-700"
      )}
      onClick={onClick}
    >
      {/* Urgent indicator */}
      {expense.isUrgent && (
        <div className="absolute top-0 right-0 rounded-bl-xl bg-rose-500 px-3 py-1 text-xs font-bold text-white shadow-lg">
          <span className="flex items-center gap-1">
            <AlertCircle className="size-3" />
            긴급
          </span>
        </div>
      )}

      <div className="space-y-4">
        {/* Header: Title + Amount */}
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100 line-clamp-1">
                {expense.title}
              </h3>
            </div>
            {expense.description && (
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-400 line-clamp-2">
                {expense.description}
              </p>
            )}
          </div>

          <div className="text-right shrink-0">
            <p className="text-2xl font-bold text-violet-600 dark:text-violet-400">
              {formatCurrency(expense.amount)}
            </p>
            <ExpenseStatusBadge status={expense.status} />
          </div>
        </div>

        {/* Details */}
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 rounded-lg bg-slate-50 dark:bg-slate-900 px-4 py-3">
          <div className="flex items-center gap-1.5">
            <User className="size-3.5 text-slate-400 shrink-0" />
            <span className="text-xs text-slate-500 dark:text-slate-400">요청자</span>
            <span className="text-sm font-medium text-slate-900 dark:text-slate-100 whitespace-nowrap">
              {expense.requesterName}
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <Tag className="size-3.5 text-slate-400 shrink-0" />
            <span className="text-xs text-slate-500 dark:text-slate-400">카테고리</span>
            <span className="text-sm font-medium text-slate-900 dark:text-slate-100 whitespace-nowrap">
              {expense.categoryName}
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <Calendar className="size-3.5 text-slate-400 shrink-0" />
            <span className="text-xs text-slate-500 dark:text-slate-400">요청일</span>
            <span className="text-sm font-medium text-slate-900 dark:text-slate-100 whitespace-nowrap">
              {format(new Date(expense.createdAt), 'M월 d일', { locale: ko })}
            </span>
          </div>
        </div>

        {/* Attachments */}
        {expense.attachments.length > 0 && (
          <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
            <Paperclip className="size-3.5" />
            <span>첨부파일 {expense.attachments.length}개</span>
          </div>
        )}
      </div>
    </div>
  )
}

"use client"

import * as React from "react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { ExpenseStatusBadge } from "./ExpenseStatusBadge"
import {
  Calendar,
  User,
  FileText,
  Download,
  Edit,
  Trash2,
  AlertCircle,
  CheckCircle2,
  XCircle,
  Clock
} from "lucide-react"
import type { Expense } from "@/hooks/useExpenses"
import { format } from "date-fns"
import { ko } from "date-fns/locale"

interface ExpenseDetailProps {
  expense: Expense | null
  open: boolean
  onOpenChange: (open: boolean) => void
  onEdit?: () => void
  onDelete?: () => void
}

export function ExpenseDetail({
  expense,
  open,
  onOpenChange,
  onEdit,
  onDelete,
}: ExpenseDetailProps) {
  if (!expense) return null

  const formatAmount = (amount: number) => {
    return new Intl.NumberFormat("ko-KR", {
      style: "currency",
      currency: "KRW",
    }).format(amount)
  }

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return bytes + " B"
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB"
    return (bytes / (1024 * 1024)).toFixed(1) + " MB"
  }

  const canEdit = expense.status === "PENDING"

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[800px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-start justify-between mb-2">
            <div className="flex-1">
              <DialogTitle className="font-serif text-3xl mb-2">
                {expense.title}
              </DialogTitle>
              <div className="flex items-center gap-3">
                <ExpenseStatusBadge status={expense.status} />
                {expense.isUrgent && (
                  <Badge className="bg-rose-500 text-white gap-1.5">
                    <AlertCircle className="size-3.5" />
                    긴급
                  </Badge>
                )}
              </div>
            </div>
          </div>
          {expense.description && (
            <DialogDescription className="text-base">
              {expense.description}
            </DialogDescription>
          )}
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* Amount - Hero section */}
          <div className="bg-gradient-to-br from-violet-50 to-indigo-50 dark:from-violet-950/20 dark:to-indigo-950/20 rounded-xl p-8 text-center">
            <p className="text-sm text-muted-foreground mb-2 font-mono uppercase tracking-wider">
              요청 금액
            </p>
            <p className="font-mono text-5xl font-bold bg-gradient-to-r from-violet-600 to-indigo-600 bg-clip-text text-transparent">
              {formatAmount(expense.amount)}
            </p>
          </div>

          {/* Info Grid */}
          <div className="grid grid-cols-2 gap-6">
            <div>
              <p className="font-mono text-xs uppercase tracking-wider text-muted-foreground mb-2">
                예산항목
              </p>
              <div className="flex items-center gap-2">
                <span className="font-mono text-sm text-muted-foreground">
                  {expense.categoryCode}
                </span>
                <span className="font-medium">{expense.categoryName}</span>
              </div>
            </div>

            <div>
              <p className="font-mono text-xs uppercase tracking-wider text-muted-foreground mb-2">
                요청자
              </p>
              <div className="flex items-center gap-2">
                <User className="size-4 text-muted-foreground" />
                <span className="font-medium">{expense.requesterName}</span>
              </div>
            </div>

            <div>
              <p className="font-mono text-xs uppercase tracking-wider text-muted-foreground mb-2">
                요청일
              </p>
              <div className="flex items-center gap-2">
                <Calendar className="size-4 text-muted-foreground" />
                <span className="font-medium">
                  {format(expense.createdAt, "PPP", { locale: ko })}
                </span>
              </div>
            </div>

            <div>
              <p className="font-mono text-xs uppercase tracking-wider text-muted-foreground mb-2">
                수정일
              </p>
              <div className="flex items-center gap-2">
                <Clock className="size-4 text-muted-foreground" />
                <span className="font-medium">
                  {format(expense.updatedAt, "PPP", { locale: ko })}
                </span>
              </div>
            </div>
          </div>

          <Separator />

          {/* Attachments */}
          {expense.attachments.length > 0 && (
            <div className="space-y-3">
              <p className="font-mono text-xs uppercase tracking-wider text-muted-foreground">
                첨부파일 ({expense.attachments.length})
              </p>
              <div className="space-y-2">
                {expense.attachments.map((file) => (
                  <div
                    key={file.id}
                    className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-900 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                  >
                    <div className="flex items-center gap-3 flex-1 min-w-0">
                      <FileText className="size-5 text-muted-foreground flex-shrink-0" />
                      <div className="flex-1 min-w-0">
                        <p className="font-medium truncate">{file.originalName}</p>
                        <p className="text-xs text-muted-foreground">
                          {formatFileSize(file.size)}
                        </p>
                      </div>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="flex-shrink-0"
                      onClick={() => window.open(file.url, "_blank")}
                    >
                      <Download className="size-4" />
                    </Button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Approval Timeline */}
          {expense.approvals.length > 0 && (
            <>
              <Separator />
              <div className="space-y-4">
                <p className="font-mono text-xs uppercase tracking-wider text-muted-foreground">
                  승인 이력
                </p>
                <div className="space-y-3">
                  {expense.approvals.map((approval, index) => (
                    <div
                      key={approval.id}
                      className="relative pl-8 pb-4 last:pb-0"
                    >
                      {/* Timeline line */}
                      {index < expense.approvals.length - 1 && (
                        <div className="absolute left-3 top-8 bottom-0 w-px bg-border" />
                      )}

                      {/* Timeline dot */}
                      <div className="absolute left-0 top-1">
                        {approval.status === "APPROVED" ? (
                          <div className="size-6 rounded-full bg-emerald-100 dark:bg-emerald-950 flex items-center justify-center">
                            <CheckCircle2 className="size-4 text-emerald-600 dark:text-emerald-400" />
                          </div>
                        ) : (
                          <div className="size-6 rounded-full bg-rose-100 dark:bg-rose-950 flex items-center justify-center">
                            <XCircle className="size-4 text-rose-600 dark:text-rose-400" />
                          </div>
                        )}
                      </div>

                      {/* Content */}
                      <div className="bg-slate-50 dark:bg-slate-900 rounded-lg p-4">
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center gap-2">
                            <span className="font-semibold">{approval.approverName}</span>
                            <Badge
                              variant={approval.status === "APPROVED" ? "default" : "destructive"}
                              className="text-xs"
                            >
                              {approval.status === "APPROVED" ? "승인" : "반려"}
                            </Badge>
                          </div>
                          <span className="text-xs text-muted-foreground">
                            {format(approval.createdAt, "PPP p", { locale: ko })}
                          </span>
                        </div>
                        {approval.comment && (
                          <p className="text-sm text-muted-foreground">
                            {approval.comment}
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}
        </div>

        {/* Actions */}
        {canEdit && (
          <div className="flex items-center justify-end gap-2 pt-4 border-t">
            <Button
              variant="outline"
              onClick={() => {
                onOpenChange(false)
                onDelete?.()
              }}
              className="text-rose-600 hover:text-rose-700 hover:bg-rose-50"
            >
              <Trash2 className="size-4 mr-2" />
              삭제
            </Button>
            <Button
              onClick={() => {
                onOpenChange(false)
                onEdit?.()
              }}
              className="bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700"
            >
              <Edit className="size-4 mr-2" />
              수정
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}

"use client"

import * as React from "react"
import { DataTable, type DataTableColumn } from "@/components/shared/DataTable"
import { TransactionTypeBadge } from "./TransactionTypeBadge"
import { PaymentMethodBadge } from "./PaymentMethodBadge"
import { formatCurrency, cn } from "@/lib/utils"
import { format } from "date-fns"
import { ko } from "date-fns/locale"
import type { Transaction } from "@/hooks/useTransactions"
import type { TransactionType, PaymentMethod } from "@/types"

interface TransactionTableProps {
  transactions: Transaction[]
  loading?: boolean
  onRowClick?: (transaction: Transaction) => void
}

export function TransactionTable({
  transactions,
  loading = false,
  onRowClick,
}: TransactionTableProps) {
  const columns: DataTableColumn<Transaction>[] = [
    {
      accessor: "date",
      header: "날짜",
      width: "120px",
      cell: (value) => (
        <span className="text-sm text-slate-600 dark:text-slate-400">
          {format(new Date(value as Date), "yyyy.MM.dd", { locale: ko })}
        </span>
      ),
    },
    {
      accessor: "type",
      header: "유형",
      width: "90px",
      cell: (value) => <TransactionTypeBadge type={value as TransactionType} />,
    },
    {
      accessor: "description",
      header: "설명",
      cell: (value, row) => (
        <div className="space-y-0.5">
          <p className="text-sm font-medium text-slate-900 dark:text-slate-100">{value as string}</p>
          {row.expenseTitle && (
            <p className="text-xs text-slate-500 dark:text-slate-400">
              연결: {row.expenseTitle}
            </p>
          )}
        </div>
      ),
    },
    {
      accessor: "paymentMethod",
      header: "결제방법",
      width: "100px",
      cell: (value) => <PaymentMethodBadge method={value as PaymentMethod} />,
    },
    {
      accessor: "amount",
      header: "금액",
      width: "130px",
      headerClassName: "text-right",
      className: "text-right",
      cell: (value, row) => (
        <span
          className={cn(
            "text-sm font-semibold",
            row.type === "INCOME"
              ? "text-blue-600 dark:text-blue-400"
              : "text-rose-600 dark:text-rose-400"
          )}
        >
          {row.type === "INCOME" ? "+" : "-"}
          {formatCurrency(value as number)}
        </span>
      ),
    },
    {
      accessor: "balance",
      header: "잔액",
      width: "140px",
      headerClassName: "text-right",
      className: "text-right",
      cell: (value) => (
        <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">
          {formatCurrency(value as number)}
        </span>
      ),
    },
  ]

  return (
    <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm overflow-hidden">
      <DataTable
        data={transactions}
        columns={columns}
        loading={loading}
        onRowClick={onRowClick}
        searchable={false}
        showPagination={true}
        pageSize={20}
        pageSizeOptions={[10, 20, 50, 100]}
        emptyState={
          <div className="text-center py-12">
            <p className="text-slate-500 dark:text-slate-400 text-sm">출납 기록이 없습니다</p>
          </div>
        }
        rowClassName={() =>
          "hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
        }
      />
    </div>
  )
}

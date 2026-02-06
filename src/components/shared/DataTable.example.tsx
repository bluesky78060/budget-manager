/**
 * DataTable Usage Examples
 *
 * This file demonstrates various usage patterns for the DataTable component.
 * Copy and adapt these examples for your use cases.
 */

import { DataTable } from "./DataTable"
import { Pencil, Trash2, Eye } from "lucide-react"

// Example 1: Simple expense table
interface Expense {
  id: string
  title: string
  amount: number
  category: string
  date: Date
  status: "pending" | "completed" | "cancelled"
}

function ExpenseTableExample() {
  const expenses: Expense[] = [
    {
      id: "1",
      title: "점심 식사",
      amount: 12000,
      category: "식비",
      date: new Date("2026-02-06"),
      status: "completed",
    },
    {
      id: "2",
      title: "교통비",
      amount: 5000,
      category: "교통",
      date: new Date("2026-02-05"),
      status: "completed",
    },
  ]

  return (
    <DataTable
      data={expenses}
      columns={[
        {
          accessor: "title",
          header: "제목",
        },
        {
          accessor: "amount",
          header: "금액",
          cell: (value) => `${(value as number).toLocaleString()}원`,
        },
        {
          accessor: "category",
          header: "카테고리",
        },
        {
          accessor: "date",
          header: "날짜",
          cell: (value) => (value as Date).toLocaleDateString("ko-KR"),
        },
        {
          accessor: "status",
          header: "상태",
          cell: (value) => {
            const statusMap = {
              pending: "대기중",
              completed: "완료",
              cancelled: "취소",
            }
            return statusMap[value as keyof typeof statusMap]
          },
        },
      ]}
      searchable
      searchPlaceholder="지출 검색..."
      onRowClick={(row) => console.log("Clicked:", row)}
    />
  )
}

// Example 2: Table with row selection and actions
function ExpenseTableWithActionsExample() {
  const expenses: Expense[] = []

  return (
    <DataTable
      data={expenses}
      columns={[
        {
          accessor: "title",
          header: "제목",
          width: "30%",
        },
        {
          accessor: "amount",
          header: "금액",
          cell: (value) => `${(value as number).toLocaleString()}원`,
          className: "font-mono text-right",
        },
        {
          accessor: "date",
          header: "날짜",
          cell: (value) => (value as Date).toLocaleDateString("ko-KR"),
        },
      ]}
      selectable
      onSelectionChange={(selected) => {
        console.log("Selected rows:", selected)
      }}
      actions={[
        {
          label: "보기",
          icon: <Eye className="size-3" />,
          onClick: (row) => console.log("View", row),
          variant: "ghost",
        },
        {
          label: "수정",
          icon: <Pencil className="size-3" />,
          onClick: (row) => console.log("Edit", row),
          variant: "ghost",
        },
        {
          label: "삭제",
          icon: <Trash2 className="size-3" />,
          onClick: (row) => console.log("Delete", row),
          variant: "destructive",
          show: (row) => row.status !== "completed", // Only show for non-completed
        },
      ]}
    />
  )
}

// Example 3: Table with custom empty state
function ExpenseTableWithEmptyStateExample() {
  return (
    <DataTable
      data={[]}
      columns={[
        { accessor: "title", header: "제목" },
        { accessor: "amount", header: "금액" },
      ]}
      emptyState={
        <div className="text-center py-8">
          <h3 className="text-lg font-medium mb-2">아직 지출이 없습니다</h3>
          <p className="text-muted-foreground mb-4">
            새로운 지출을 추가해보세요
          </p>
          <button className="px-4 py-2 bg-primary text-white rounded-md">
            지출 추가
          </button>
        </div>
      }
    />
  )
}

// Example 4: Loading state
function ExpenseTableLoadingExample() {
  return (
    <DataTable
      data={[]}
      columns={[
        { accessor: "title", header: "제목" },
        { accessor: "amount", header: "금액" },
        { accessor: "category", header: "카테고리" },
      ]}
      loading={true}
      loadingRows={8}
    />
  )
}

// Example 5: Custom pagination and sorting
function ExpenseTableAdvancedExample() {
  const expenses: Expense[] = []

  return (
    <DataTable
      data={expenses}
      columns={[
        {
          accessor: "title",
          header: "제목",
          sortable: true,
        },
        {
          accessor: "amount",
          header: "금액",
          sortable: true,
          cell: (value) => `${(value as number).toLocaleString()}원`,
        },
        {
          accessor: "date",
          header: "날짜",
          sortable: false, // Disable sorting for this column
        },
      ]}
      defaultSortKey="amount"
      defaultSortDirection="desc"
      pageSize={20}
      pageSizeOptions={[10, 20, 50, 100]}
      searchable
      searchKeys={["title", "category"]} // Only search in title and category
    />
  )
}

// Example 6: Nested data access
interface User {
  id: string
  name: string
  profile: {
    age: number
    city: string
  }
}

function UserTableExample() {
  const users: User[] = [
    {
      id: "1",
      name: "홍길동",
      profile: { age: 30, city: "서울" },
    },
  ]

  return (
    <DataTable
      data={users}
      columns={[
        {
          accessor: "name",
          header: "이름",
        },
        {
          accessor: "profile.age", // Nested accessor
          header: "나이",
          cell: (value) => `${value}세`,
        },
        {
          accessor: "profile.city",
          header: "도시",
        },
      ]}
    />
  )
}

// Example 7: Custom row styling
function ExpenseTableWithStylingExample() {
  const expenses: Expense[] = []

  return (
    <DataTable
      data={expenses}
      columns={[
        { accessor: "title", header: "제목" },
        { accessor: "amount", header: "금액" },
      ]}
      rowClassName={(row) => {
        if (row.status === "cancelled") return "opacity-50 line-through"
        if (row.amount > 50000) return "bg-yellow-50 dark:bg-yellow-950/20"
        return ""
      }}
    />
  )
}

export {
  ExpenseTableExample,
  ExpenseTableWithActionsExample,
  ExpenseTableWithEmptyStateExample,
  ExpenseTableLoadingExample,
  ExpenseTableAdvancedExample,
  UserTableExample,
  ExpenseTableWithStylingExample,
}

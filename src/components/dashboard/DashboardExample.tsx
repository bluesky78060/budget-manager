"use client"

import * as React from "react"
import {
  BudgetGauge,
  MonthlyTrend,
  CategoryBreakdown,
  ExpenseByStatus,
  AlertBanner,
  ActivityFeed,
  BalanceCard,
  ApprovalQueue,
  type Alert,
  type PendingApproval,
} from "./widgets"

/**
 * Dashboard Example Component
 *
 * This demonstrates how to use all dashboard widgets together.
 * Replace the mock data with real data from your hooks/API.
 */
export function DashboardExample() {
  // Mock data - replace with real data hooks
  const [alerts, setAlerts] = React.useState<Alert[]>([
    {
      id: "1",
      type: "error",
      title: "예산 초과 경고",
      message: "운영비 예산이 90%를 초과했습니다. 지출 계획을 검토해주세요.",
      action: {
        label: "상세 보기",
        onClick: () => console.log("View budget details"),
      },
    },
    {
      id: "2",
      type: "warning",
      title: "승인 대기 중",
      message: "3건의 지출 요청이 승인을 기다리고 있습니다.",
      action: {
        label: "승인하기",
        onClick: () => console.log("Go to approvals"),
      },
    },
    {
      id: "3",
      type: "info",
      title: "긴급 지출 요청",
      message: "김철수님의 긴급 장비 구매 요청이 있습니다.",
    },
  ])

  const monthlyTrendData = [
    { month: "9월", income: 5000000, expense: 3500000 },
    { month: "10월", income: 5500000, expense: 4200000 },
    { month: "11월", income: 6000000, expense: 4800000 },
    { month: "12월", income: 5800000, expense: 5100000 },
    { month: "1월", income: 6200000, expense: 4500000 },
    { month: "2월", income: 6500000, expense: 5200000 },
  ]

  const categoryData = [
    { name: "인건비", amount: 2500000, color: "#3b82f6" },
    { name: "운영비", amount: 1800000, color: "#10b981" },
    { name: "마케팅", amount: 1200000, color: "#f59e0b" },
    { name: "장비 구매", amount: 800000, color: "#ef4444" },
    { name: "출장비", amount: 500000, color: "#8b5cf6" },
    { name: "기타", amount: 300000, color: "#6b7280" },
  ]

  const expenseStatusData = [
    { status: "PENDING" as const, count: 3, amount: 4100000 },
    { status: "APPROVED" as const, count: 12, amount: 15000000 },
    { status: "REJECTED" as const, count: 2, amount: 5500000 },
    { status: "PAID" as const, count: 8, amount: 12000000 },
  ]

  // Use static dates for mock data to avoid purity issues
  const baseDate = new Date(2024, 0, 15, 10, 0, 0); // Jan 15, 2024 at 10:00

  const activities = [
    {
      id: "1",
      type: "expense_approved" as const,
      userId: "admin1",
      userName: "박관리자",
      title: "출장비 정산 승인",
      description: "부산 고객사 미팅 출장비",
      amount: 450000,
      timestamp: new Date(baseDate.getTime() - 1000 * 60 * 15),
    },
    {
      id: "2",
      type: "expense_created" as const,
      userId: "user1",
      userName: "김철수",
      title: "노트북 구매 요청",
      description: "개발팀 신규 인력용",
      amount: 3500000,
      timestamp: new Date(baseDate.getTime() - 1000 * 60 * 45),
    },
    {
      id: "3",
      type: "expense_paid" as const,
      userId: "accountant1",
      userName: "최출납",
      title: "서버 호스팅 비용 지급",
      amount: 1200000,
      timestamp: new Date(baseDate.getTime() - 1000 * 60 * 120),
    },
    {
      id: "4",
      type: "budget_approved" as const,
      userId: "admin1",
      userName: "박관리자",
      title: "2분기 인건비 예산 승인",
      amount: 50000000,
      timestamp: new Date(baseDate.getTime() - 1000 * 60 * 180),
    },
  ];

  const pendingApprovals: PendingApproval[] = [
    {
      id: "1",
      title: "노트북 구매",
      requester: "김철수",
      amount: 3500000,
      category: "장비 구매",
      isUrgent: true,
      createdAt: new Date(baseDate.getTime() - 1000 * 60 * 45),
    },
    {
      id: "2",
      title: "사무용품 구매",
      requester: "이영희",
      amount: 150000,
      category: "운영비",
      isUrgent: false,
      createdAt: new Date(baseDate.getTime() - 1000 * 60 * 30),
    },
    {
      id: "3",
      title: "광고비 집행",
      requester: "정마케터",
      amount: 2000000,
      category: "마케팅",
      isUrgent: false,
      createdAt: new Date(baseDate.getTime() - 1000 * 60 * 60),
    },
  ];

  const handleDismissAlert = (id: string) => {
    setAlerts(prev => prev.filter(alert => alert.id !== id))
  }

  const handleApprove = (id: string) => {
    console.log("Approve expense:", id)
    // Implement approval logic
  }

  return (
    <div className="space-y-6 p-6">
      {/* Page header */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight">대시보드</h1>
        <p className="text-muted-foreground">재무 현황을 한눈에 확인하세요</p>
      </div>

      {/* Alerts */}
      <AlertBanner alerts={alerts} onDismiss={handleDismissAlert} />

      {/* Main grid */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {/* Balance Card - spans 2 columns */}
        <BalanceCard
          balance={45000000}
          monthlyIncome={6500000}
          monthlyExpense={5200000}
          previousMonthBalance={43700000}
          className="md:col-span-2"
        />

        {/* Budget Gauge */}
        <BudgetGauge
          title="1분기 운영비"
          budgetAmount={30000000}
          spentAmount={27000000}
          size="md"
        />
      </div>

      {/* Charts grid */}
      <div className="grid gap-6 md:grid-cols-2">
        {/* Monthly Trend */}
        <MonthlyTrend data={monthlyTrendData} />

        {/* Expense by Status */}
        <ExpenseByStatus data={expenseStatusData} />
      </div>

      {/* Category and Activity grid */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {/* Category Breakdown */}
        <CategoryBreakdown data={categoryData} />

        {/* Activity Feed */}
        <ActivityFeed activities={activities} />

        {/* Approval Queue */}
        <ApprovalQueue
          approvals={pendingApprovals}
          onApprove={handleApprove}
          onViewAll={() => console.log("View all approvals")}
          sortBy="urgent"
        />
      </div>
    </div>
  )
}

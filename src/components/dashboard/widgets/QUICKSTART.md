# Quick Start Guide

Get started with dashboard widgets in 5 minutes.

## Step 1: Import Widgets

```tsx
import {
  BudgetGauge,
  MonthlyTrend,
  CategoryBreakdown,
  ExpenseByStatus,
  AlertBanner,
  ActivityFeed,
  BalanceCard,
  ApprovalQueue,
} from "@/components/dashboard/widgets"
```

## Step 2: Use in Your Page

```tsx
export default function DashboardPage() {
  return (
    <div className="space-y-6 p-6">
      <h1 className="text-3xl font-bold">대시보드</h1>

      {/* Balance Card */}
      <BalanceCard
        balance={45000000}
        monthlyIncome={6500000}
        monthlyExpense={5200000}
      />

      {/* Charts Grid */}
      <div className="grid gap-6 md:grid-cols-2">
        <MonthlyTrend
          data={[
            { month: "1월", income: 6200000, expense: 4500000 },
            { month: "2월", income: 6500000, expense: 5200000 },
          ]}
        />

        <BudgetGauge
          title="1분기 운영비"
          budgetAmount={30000000}
          spentAmount={27000000}
        />
      </div>
    </div>
  )
}
```

## Step 3: Connect Real Data

```tsx
"use client"

import { useBudgets } from "@/hooks/useBudgets"
import { useExpenses } from "@/hooks/useExpenses"
import { BudgetGauge, ExpenseByStatus } from "@/components/dashboard/widgets"

export default function DashboardPage() {
  const { budgets, loading: budgetsLoading } = useBudgets()
  const { expenses, loading: expensesLoading } = useExpenses()

  // Transform data
  const statusData = [
    {
      status: "PENDING" as const,
      count: expenses.filter(e => e.status === "PENDING").length,
      amount: expenses
        .filter(e => e.status === "PENDING")
        .reduce((sum, e) => sum + e.amount, 0),
    },
    // Add other statuses...
  ]

  return (
    <div className="space-y-6 p-6">
      <ExpenseByStatus data={statusData} loading={expensesLoading} />

      {budgets.map(budget => (
        <BudgetGauge
          key={budget.id}
          title={budget.categoryName}
          budgetAmount={budget.amount}
          spentAmount={budget.spentAmount}
          loading={budgetsLoading}
        />
      ))}
    </div>
  )
}
```

## Step 4: Customize Layout

```tsx
{/* Full width balance card */}
<BalanceCard {...props} className="w-full" />

{/* Grid with custom spans */}
<div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
  <Widget className="md:col-span-2" />  {/* Takes 2 columns */}
  <Widget />                             {/* Takes 1 column */}
</div>

{/* Responsive columns */}
<div className="grid gap-6 grid-cols-1 md:grid-cols-2 lg:grid-cols-4">
  <Widget />
  <Widget />
  <Widget />
  <Widget />
</div>
```

## Step 5: Add Interactions

```tsx
const [alerts, setAlerts] = useState([...])

<AlertBanner
  alerts={alerts}
  onDismiss={(id) => setAlerts(prev => prev.filter(a => a.id !== id))}
/>

<ApprovalQueue
  approvals={pendingItems}
  onApprove={(id) => handleApprove(id)}
  onViewAll={() => router.push("/approvals")}
/>
```

## Common Patterns

### With Loading State

```tsx
const { data, loading } = useYourHook()

<Widget data={data} loading={loading} />
```

### With Memo for Performance

```tsx
const chartData = useMemo(() => {
  return expensesData.map(/* transform */)
}, [expensesData])

<MonthlyTrend data={chartData} />
```

### With Error Handling

```tsx
const { data, loading, error } = useYourHook()

{error ? (
  <Alert type="error" message={error} />
) : (
  <Widget data={data} loading={loading} />
)}
```

## Full Example

See `DashboardExample.tsx` for a complete working example with all widgets.

```tsx
import { DashboardExample } from "@/components/dashboard/DashboardExample"

export default function Page() {
  return <DashboardExample />
}
```

## Troubleshooting

### Widget not showing

- Check if data is defined
- Verify loading state is false
- Check browser console for errors

### Styles not applying

- Ensure Tailwind CSS is configured
- Check dark mode is working
- Verify shadcn/ui components are installed

### TypeScript errors

- Update types: `npm install --save-dev @types/react`
- Check all required props are provided
- Use type assertions for status enums

### Chart not rendering

- Recharts needs client component: add `"use client"`
- Check data format matches interface
- Verify ResponsiveContainer has height

## Next Steps

1. Read [README.md](./README.md) for detailed API docs
2. Check [DESIGN.md](./DESIGN.md) for styling guidelines
3. Review [IMPLEMENTATION.md](./IMPLEMENTATION.md) for technical details

## Need Help?

- Check TypeScript types for available props
- Look at DashboardExample.tsx for usage patterns
- Review widget source code for implementation details

---

**Happy Building!** 🚀

# Reports API Documentation

## Overview
The Reports API provides comprehensive financial reporting capabilities for the budget manager system. All endpoints require authentication and appropriate permissions.

## Permissions
- **REPORT_VIEW**: Required for viewing reports (ADMIN, ACCOUNTANT, LEADER, MEMBER, VIEWER)
- **REPORT_EXPORT**: Required for exporting reports (ADMIN, ACCOUNTANT, LEADER)

## API Endpoints

### 1. Budget Execution Report
**GET** `/api/reports/budget-execution`

Compares budgeted amounts vs actual expenses for a fiscal period.

**Query Parameters:**
- `year` (required): Fiscal year (number, 2000-2100)
- `quarter` (optional): Quarter (1-4), omit for yearly report

**Response:**
```json
{
  "success": true,
  "data": {
    "period": {
      "startDate": "2024-01-01T00:00:00.000Z",
      "endDate": "2024-12-31T23:59:59.999Z"
    },
    "year": 2024,
    "quarter": null,
    "categories": [
      {
        "categoryId": "cat_123",
        "categoryName": "인건비",
        "categoryCode": "HR",
        "budgetAmount": "10000000",
        "executedAmount": "8500000",
        "executionRate": 85.00,
        "remaining": "1500000",
        "isOverBudget": false
      }
    ],
    "totalBudget": "50000000",
    "totalExecuted": "42500000",
    "overallRate": 85.00,
    "totalRemaining": "7500000"
  }
}
```

**Example:**
```bash
# Yearly report
GET /api/reports/budget-execution?year=2024

# Quarterly report
GET /api/reports/budget-execution?year=2024&quarter=2
```

---

### 2. Income/Expense Report
**GET** `/api/reports/income-expense`

Analyzes cash flow and transaction patterns over a date range.

**Query Parameters:**
- `startDate` (required): Start date (ISO format YYYY-MM-DD)
- `endDate` (required): End date (ISO format YYYY-MM-DD)

**Response:**
```json
{
  "success": true,
  "data": {
    "period": {
      "startDate": "2024-01-01T00:00:00.000Z",
      "endDate": "2024-03-31T23:59:59.999Z"
    },
    "totalIncome": "30000000",
    "totalExpense": "25000000",
    "netAmount": "5000000",
    "byMonth": [
      {
        "month": "2024-01",
        "income": "10000000",
        "expense": "8000000",
        "net": "2000000"
      }
    ],
    "byPaymentMethod": [
      {
        "method": "TRANSFER",
        "income": "20000000",
        "expense": "15000000",
        "total": "5000000"
      }
    ],
    "transactionCount": {
      "income": 45,
      "expense": 123,
      "total": 168
    }
  }
}
```

**Example:**
```bash
GET /api/reports/income-expense?startDate=2024-01-01&endDate=2024-03-31
```

---

### 3. Category Analysis Report
**GET** `/api/reports/by-category`

Breaks down income or expenses by budget category.

**Query Parameters:**
- `startDate` (required): Start date (ISO format YYYY-MM-DD)
- `endDate` (required): End date (ISO format YYYY-MM-DD)
- `type` (required): Transaction type ("INCOME" or "EXPENSE")

**Response:**
```json
{
  "success": true,
  "data": {
    "period": {
      "startDate": "2024-01-01T00:00:00.000Z",
      "endDate": "2024-12-31T23:59:59.999Z"
    },
    "type": "EXPENSE",
    "categories": [
      {
        "categoryId": "cat_123",
        "categoryName": "인건비",
        "categoryCode": "HR",
        "totalAmount": "15000000",
        "percentage": 60.00,
        "transactionCount": 48,
        "averageAmount": "312500"
      }
    ],
    "totalAmount": "25000000",
    "categoryCount": 5
  }
}
```

**Example:**
```bash
GET /api/reports/by-category?startDate=2024-01-01&endDate=2024-12-31&type=EXPENSE
```

---

### 4. Summary Report
**GET** `/api/reports/summary`

Comprehensive dashboard report combining budget execution, cash flow, and trends.

**Query Parameters:**
- `period` (required): Period type ("month", "quarter", or "year")
- `year` (required): Fiscal year (number, 2000-2100)
- `month` (optional): Month (1-12), required for monthly reports
- `quarter` (optional): Quarter (1-4), required for quarterly reports

**Response:**
```json
{
  "success": true,
  "data": {
    "period": {
      "startDate": "2024-01-01T00:00:00.000Z",
      "endDate": "2024-03-31T23:59:59.999Z"
    },
    "budgetExecution": {
      "totalBudget": "50000000",
      "totalExecuted": "42500000",
      "executionRate": 85.00,
      "categoriesOverBudget": 2
    },
    "cashFlow": {
      "income": "30000000",
      "expense": "25000000",
      "net": "5000000"
    },
    "topCategories": {
      "expenses": [
        {
          "categoryName": "인건비",
          "amount": "15000000",
          "percentage": 60.00
        }
      ],
      "income": []
    },
    "trends": {
      "monthlyExpenses": [
        {
          "month": "2024-01",
          "amount": "8000000"
        }
      ]
    }
  },
  "meta": {
    "periodType": "quarter",
    "year": 2024,
    "quarter": 1
  }
}
```

**Examples:**
```bash
# Monthly report
GET /api/reports/summary?period=month&year=2024&month=3

# Quarterly report
GET /api/reports/summary?period=quarter&year=2024&quarter=2

# Yearly report
GET /api/reports/summary?period=year&year=2024
```

---

### 5. Export Report
**GET** `/api/reports/export`

Export any report in JSON or CSV format for download.

**Query Parameters:**
- `type` (required): Report type ("budget-execution", "income-expense", "by-category", "summary")
- `format` (required): Export format ("json" or "csv")
- Additional parameters based on report type (same as individual endpoints above)

**Response:**
Returns downloadable file with appropriate Content-Disposition header.

**Examples:**
```bash
# Export budget execution as CSV
GET /api/reports/export?type=budget-execution&format=csv&year=2024&quarter=2

# Export income/expense as JSON
GET /api/reports/export?type=income-expense&format=json&startDate=2024-01-01&endDate=2024-03-31

# Export category analysis as CSV
GET /api/reports/export?type=by-category&format=csv&startDate=2024-01-01&endDate=2024-12-31&categoryType=EXPENSE

# Export summary report as CSV
GET /api/reports/export?type=summary&format=csv&period=quarter&year=2024&quarter=2
```

**CSV Format:**
- UTF-8 encoded with BOM for Excel compatibility
- Comma-separated values
- Headers in Korean
- Summary rows included where applicable

---

## Implementation Details

### Core Utility: `src/lib/report-generator.ts`

The report generator provides reusable functions for all report types:

```typescript
// Generate budget execution report
export async function generateBudgetExecutionReport(
  year: number,
  quarter?: number
): Promise<BudgetExecutionReport>

// Generate income/expense report
export async function generateIncomeExpenseReport(
  period: ReportPeriod
): Promise<IncomeExpenseReport>

// Generate category analysis report
export async function generateCategoryReport(
  period: ReportPeriod,
  type: "INCOME" | "EXPENSE"
): Promise<CategoryReport>

// Generate summary dashboard report
export async function generateSummaryReport(
  period: ReportPeriod,
  year: number,
  quarter?: number
): Promise<SummaryReport>
```

### Key Features

1. **Efficient Queries**: Uses Prisma aggregations and groupBy for optimal database performance
2. **Date Validation**: Validates date ranges and prevents future dates
3. **Decimal Precision**: Uses Prisma.Decimal for accurate financial calculations
4. **Execution Rate Calculation**: Budget vs actual with percentage and remaining amounts
5. **Multi-dimensional Analysis**:
   - By category
   - By payment method
   - By time period (monthly, quarterly, yearly)
6. **Export Formats**: JSON and CSV with Excel compatibility

### Data Sources

- **Budget**: From `Budget` table (APPROVED status only)
- **Expenses**: From `Expense` table (PAID status only)
- **Transactions**: From `Transaction` table
- **Categories**: From `BudgetCategory` table

### Calculations

**Execution Rate:**
```
executionRate = (executedAmount / budgetAmount) * 100
```

**Percentage:**
```
percentage = (categoryAmount / totalAmount) * 100
```

**Net Amount:**
```
netAmount = totalIncome - totalExpense
```

---

## Error Handling

All endpoints return consistent error responses:

```json
{
  "error": "Error message in Korean"
}
```

**Common HTTP Status Codes:**
- `200`: Success
- `400`: Bad request (invalid parameters)
- `401`: Unauthorized (not authenticated)
- `403`: Forbidden (insufficient permissions)
- `500`: Internal server error

---

## Testing Examples

### Budget Execution Report
```bash
# Test yearly report
curl -H "Authorization: Bearer <token>" \
  "http://localhost:3000/api/reports/budget-execution?year=2024"

# Test quarterly report
curl -H "Authorization: Bearer <token>" \
  "http://localhost:3000/api/reports/budget-execution?year=2024&quarter=2"
```

### Income/Expense Report
```bash
curl -H "Authorization: Bearer <token>" \
  "http://localhost:3000/api/reports/income-expense?startDate=2024-01-01&endDate=2024-03-31"
```

### Category Analysis
```bash
curl -H "Authorization: Bearer <token>" \
  "http://localhost:3000/api/reports/by-category?startDate=2024-01-01&endDate=2024-12-31&type=EXPENSE"
```

### Summary Report
```bash
# Monthly
curl -H "Authorization: Bearer <token>" \
  "http://localhost:3000/api/reports/summary?period=month&year=2024&month=3"

# Quarterly
curl -H "Authorization: Bearer <token>" \
  "http://localhost:3000/api/reports/summary?period=quarter&year=2024&quarter=2"

# Yearly
curl -H "Authorization: Bearer <token>" \
  "http://localhost:3000/api/reports/summary?period=year&year=2024"
```

### Export
```bash
# Download CSV
curl -H "Authorization: Bearer <token>" \
  "http://localhost:3000/api/reports/export?type=budget-execution&format=csv&year=2024" \
  -o report.csv

# Download JSON
curl -H "Authorization: Bearer <token>" \
  "http://localhost:3000/api/reports/export?type=summary&format=json&period=year&year=2024" \
  -o report.json
```

---

## Files Created

1. **src/lib/report-generator.ts** - Core report generation utilities
2. **src/app/api/reports/budget-execution/route.ts** - Budget execution endpoint
3. **src/app/api/reports/income-expense/route.ts** - Income/expense endpoint
4. **src/app/api/reports/by-category/route.ts** - Category analysis endpoint
5. **src/app/api/reports/summary/route.ts** - Summary dashboard endpoint
6. **src/app/api/reports/export/route.ts** - Export endpoint

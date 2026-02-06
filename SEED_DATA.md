# Seed Data Documentation

This document describes all test data created by the seed script (`prisma/seed.ts`).

## Overview

The seed script creates a complete test environment with realistic data for development and testing purposes.

## Running the Seed Script

```bash
# Automated (with setup)
./scripts/setup.sh

# Manual
npx prisma db seed

# Or directly
npx ts-node prisma/seed.ts

# Reset and re-seed
./scripts/reset-db.sh
```

## User Accounts

### Administrator
- **Email:** admin@example.com
- **Password:** admin123
- **Role:** ADMIN
- **Permissions:** Full system access, all operations

### Accountant
- **Email:** accountant@example.com
- **Password:** test123
- **Role:** ACCOUNTANT
- **Permissions:** Financial management, budget approval, payment processing

### Team Leader
- **Email:** leader@example.com
- **Password:** test123
- **Role:** LEADER
- **Permissions:** Approve team expenses, view team budgets

### Team Member
- **Email:** member@example.com
- **Password:** test123
- **Role:** MEMBER
- **Permissions:** Submit expense requests, view own expenses

### Viewer
- **Email:** viewer@example.com
- **Password:** test123
- **Role:** VIEWER
- **Permissions:** Read-only access to reports and dashboards

## Budget Categories

### Hierarchical Structure

```
인건비 (HR)

운영비 (OPS)
├── 사무용품 (OPS-OFFICE)
├── 통신비 (OPS-COMM)
└── 임차료 (OPS-RENT)

사업비 (BIZ)
├── 마케팅 (BIZ-MKT)
└── 출장비 (BIZ-TRAVEL)

복리후생 (WELFARE)
```

### Category Details

| Code | Name | Parent | Description |
|------|------|--------|-------------|
| HR | 인건비 | - | Personnel costs |
| OPS | 운영비 | - | Operational expenses |
| OPS-OFFICE | 사무용품 | OPS | Office supplies |
| OPS-COMM | 통신비 | OPS | Communication costs |
| OPS-RENT | 임차료 | OPS | Rent and facilities |
| BIZ | 사업비 | - | Business expenses |
| BIZ-MKT | 마케팅 | BIZ | Marketing and advertising |
| BIZ-TRAVEL | 출장비 | BIZ | Travel expenses |
| WELFARE | 복리후생 | - | Employee welfare |

## 2025 Budget Allocations

### Annual Budgets (No Quarter)

| Category | Amount (KRW) | Status |
|----------|--------------|--------|
| 인건비 (HR) | 500,000,000 | APPROVED |
| 복리후생 (WELFARE) | 40,000,000 | APPROVED |

### Quarterly Budgets

#### Q1 (1분기)
| Category | Amount (KRW) | Status |
|----------|--------------|--------|
| 사무용품 | 10,000,000 | APPROVED |
| 통신비 | 5,000,000 | APPROVED |
| 임차료 | 30,000,000 | APPROVED |
| 마케팅 | 50,000,000 | APPROVED |
| 출장비 | 15,000,000 | APPROVED |

#### Q2 (2분기)
| Category | Amount (KRW) | Status |
|----------|--------------|--------|
| 사무용품 | 10,000,000 | APPROVED |
| 통신비 | 5,000,000 | APPROVED |
| 임차료 | 30,000,000 | APPROVED |
| 마케팅 | 50,000,000 | APPROVED |
| 출장비 | 20,000,000 | APPROVED |

#### Q3 (3분기)
| Category | Amount (KRW) | Status |
|----------|--------------|--------|
| 사무용품 | 10,000,000 | APPROVED |
| 통신비 | 5,000,000 | APPROVED |
| 임차료 | 30,000,000 | APPROVED |
| 마케팅 | 80,000,000 | APPROVED |
| 출장비 | 25,000,000 | APPROVED |

#### Q4 (4분기)
| Category | Amount (KRW) | Status |
|----------|--------------|--------|
| 사무용품 | 10,000,000 | APPROVED |
| 통신비 | 5,000,000 | APPROVED |
| 임차료 | 30,000,000 | APPROVED |
| 마케팅 | 70,000,000 | APPROVED |
| 출장비 | 20,000,000 | APPROVED |

### Total Annual Budget: 1,020,000,000 KRW (약 10억 2천만원)

## Sample Expenses

### Approved Expenses

| Title | Amount (KRW) | Category | Requester | Status | Urgent |
|-------|--------------|----------|-----------|--------|--------|
| 노트북 구매 | 3,500,000 | 사무용품 | member | APPROVED | No |
| 사무실 월세 | 30,000,000 | 임차료 | accountant | PAID | No |
| Google Ads 광고비 | 15,000,000 | 마케팅 | leader | APPROVED | No |
| 프린터 토너 구매 | 500,000 | 사무용품 | member | APPROVED | No |
| CES 2025 출장비 | 8,000,000 | 출장비 | leader | APPROVED | Yes |
| 직원 건강검진 | 6,000,000 | 복리후생 | accountant | APPROVED | No |
| 회사 핸드폰 요금 | 2,500,000 | 통신비 | accountant | APPROVED | No |

### Pending Expenses

| Title | Amount (KRW) | Category | Requester | Status | Urgent |
|-------|--------------|----------|-----------|--------|--------|
| 사무용품 정기 구매 | 350,000 | 사무용품 | member | PENDING | No |
| 마케팅 컨설팅 | 12,000,000 | 마케팅 | leader | PENDING | No |
| 긴급 장비 수리 | 2,800,000 | 운영비 | member | PENDING | Yes |

## Approval Flow

For each approved expense, two approval records are created:

### Step 1: Team Leader Approval
- **Approver:** leader@example.com
- **Status:** APPROVED
- **Comment:** "승인합니다."

### Step 2: Accountant Approval
- **Approver:** accountant@example.com
- **Status:** APPROVED
- **Comment:** "예산 확인 완료. 승인합니다."

## Transaction Records

### Initial State
- **Date:** 2025-01-02
- **Type:** INCOME
- **Amount:** 1,000,000,000 KRW
- **Description:** 2025년 1분기 예산 입금
- **Balance:** 1,000,000,000 KRW

### January Transactions

| Date | Type | Amount (KRW) | Description | Balance (KRW) |
|------|------|--------------|-------------|---------------|
| 01-05 | EXPENSE | 30,000,000 | 1월 사무실 임차료 | 970,000,000 |
| 01-10 | EXPENSE | 2,500,000 | 법인 핸드폰 요금 | 967,500,000 |
| 01-15 | EXPENSE | 3,500,000 | 노트북 구매 | 964,000,000 |
| 01-20 | EXPENSE | 500,000 | 프린터 토너 구매 | 963,500,000 |
| 01-25 | EXPENSE | 8,000,000 | CES 2025 출장비 | 955,500,000 |
| 01-28 | EXPENSE | 6,000,000 | 직원 건강검진 | 949,500,000 |

### February Transactions

| Date | Type | Amount (KRW) | Description | Balance (KRW) |
|------|------|--------------|-------------|---------------|
| 02-01 | INCOME | 50,000,000 | 긴급 예산 추가 입금 | 999,500,000 |
| 02-05 | EXPENSE | 30,000,000 | 2월 사무실 임차료 | 969,500,000 |
| 02-10 | EXPENSE | 15,000,000 | Google Ads 광고비 | 954,500,000 |

### Current Balance: 954,500,000 KRW

## Audit Logs

Sample audit logs for tracking system activities:

1. **Budget Creation**
   - User: admin@example.com
   - Action: CREATE
   - Table: budgets
   - Description: 2025 budget approval

2. **Expense Approval**
   - User: accountant@example.com
   - Action: APPROVE
   - Table: expenses
   - Description: Status change from PENDING to APPROVED

## Data Statistics

| Entity | Count |
|--------|-------|
| Users | 5 |
| Budget Categories | 8 |
| Budget Allocations | 22 |
| Expenses | 10 |
| Transactions | 10 |
| Approvals | 14 (2 per approved expense) |
| Audit Logs | 2 |

## Payment Methods Used

| Method | Transactions | Total Amount (KRW) |
|--------|--------------|---------------------|
| TRANSFER | 7 | 1,083,500,000 |
| CARD | 3 | 12,000,000 |

## Testing Scenarios

The seed data supports testing these scenarios:

### 1. User Authentication
- Login with different roles
- Test role-based permissions

### 2. Budget Management
- View budget allocations
- Check budget vs. actual spending
- Quarterly budget tracking

### 3. Expense Workflow
- Submit new expense request
- Approve pending expenses
- Reject expense requests
- Track approval flow

### 4. Transaction Management
- View transaction history
- Check current balance
- Filter by date range
- Export transaction records

### 5. Reporting
- Budget utilization reports
- Category-wise spending
- Approval status dashboard
- Monthly financial summaries

### 6. Role-Based Access
- **ADMIN:** Can do everything
- **ACCOUNTANT:** Can approve expenses, manage budgets
- **LEADER:** Can approve team expenses
- **MEMBER:** Can submit expenses, view own records
- **VIEWER:** Read-only access

## Customizing Seed Data

To modify seed data, edit `prisma/seed.ts`:

```typescript
// Add more users
const newUser = await prisma.user.create({
  data: {
    email: 'newuser@example.com',
    name: '새 사용자',
    password: await hash('password123', 12),
    role: Role.MEMBER,
  },
});

// Add more categories
const newCategory = await prisma.budgetCategory.create({
  data: {
    name: '교육훈련비',
    code: 'TRAINING',
  },
});

// Add more budgets
await prisma.budget.create({
  data: {
    year: 2025,
    quarter: 1,
    categoryId: newCategory.id,
    amount: 20000000,
    status: BudgetStatus.APPROVED,
  },
});
```

Then re-run:
```bash
npx prisma db seed
```

## Data Integrity

The seed script ensures:

1. **Idempotency:** Can be run multiple times safely using `upsert`
2. **Referential Integrity:** All foreign keys are valid
3. **Realistic Data:** Amounts and dates are realistic
4. **Korean Language:** All text in Korean for authenticity
5. **Approval Flow:** Proper approval chain with correct status

## Security Notes

⚠️ **Important:** This seed data is for **DEVELOPMENT ONLY**

- Passwords are simple (admin123, test123)
- Users have well-known email addresses
- Data is not encrypted
- No rate limiting or security hardening

**DO NOT use this seed data in production!**

For production:
- Use strong passwords
- Enable 2FA
- Implement proper access controls
- Use environment-specific secrets
- Follow security best practices

## Resetting Data

To start fresh:

```bash
# Complete reset
./scripts/reset-db.sh

# Or manually
npx prisma migrate reset --force

# Just re-seed (without dropping)
npx prisma db seed
```

⚠️ **Warning:** Reset will delete ALL existing data!

## Next Steps

1. Run seed script
2. Login with test accounts
3. Explore the application
4. Test different workflows
5. Modify seed data for your needs

For production deployment, see [SETUP.md](./SETUP.md).

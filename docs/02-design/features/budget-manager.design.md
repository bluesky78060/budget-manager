# Design: 예산 통합 관리 시스템 (Budget Manager)

> **Feature Name**: budget-manager
> **Created**: 2026-02-06
> **Status**: Active
> **Phase**: Design
> **Related Plan**: [budget-manager.plan.md](../../01-plan/features/budget-manager.plan.md)

---

## 1. 시스템 아키텍처

### 1.1 전체 구조
```
┌─────────────────────────────────────────────────────────────┐
│                        Client (Browser)                      │
│  ┌─────────────────────────────────────────────────────────┐ │
│  │              Next.js App (React 19)                     │ │
│  │  ┌──────────┬──────────┬──────────┬──────────────────┐  │ │
│  │  │Dashboard │ Budgets  │ Expenses │ Transactions     │  │ │
│  │  │  Page    │   Page   │   Page   │    Page          │  │ │
│  │  └──────────┴──────────┴──────────┴──────────────────┘  │ │
│  │                    ↓ hooks (React Query)                 │ │
│  │  ┌─────────────────────────────────────────────────────┐ │ │
│  │  │ useDashboard | useBudgets | useExpenses | etc.     │ │ │
│  │  └─────────────────────────────────────────────────────┘ │ │
│  └─────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────┘
                              │ HTTP (API Routes)
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                    Next.js API Routes                        │
│  ┌─────────────────────────────────────────────────────────┐ │
│  │ /api/auth     - NextAuth.js (인증)                      │ │
│  │ /api/budgets  - 예산 CRUD                               │ │
│  │ /api/expenses - 지출 관리 + 결재 워크플로우              │ │
│  │ /api/transactions - 출납 장부                           │ │
│  │ /api/categories - 예산 카테고리                         │ │
│  │ /api/reports  - 보고서 생성                             │ │
│  └─────────────────────────────────────────────────────────┘ │
│                              │ Prisma ORM                    │
│                              ▼                               │
│  ┌─────────────────────────────────────────────────────────┐ │
│  │                    PostgreSQL                           │ │
│  │  users | budgets | expenses | transactions | audit_logs │ │
│  └─────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────┘
```

### 1.2 디렉토리 구조
```
src/
├── app/
│   ├── (auth)/              # 인증 페이지 (로그인, 회원가입)
│   │   ├── login/page.tsx
│   │   ├── register/page.tsx
│   │   └── layout.tsx
│   ├── (dashboard)/         # 대시보드 레이아웃
│   │   ├── dashboard/page.tsx
│   │   ├── budget/page.tsx
│   │   ├── expenses/page.tsx
│   │   ├── transactions/page.tsx
│   │   ├── approvals/page.tsx
│   │   ├── reports/page.tsx
│   │   ├── settings/page.tsx
│   │   └── layout.tsx
│   └── api/                 # API Routes
│       ├── auth/
│       ├── budgets/
│       ├── expenses/
│       ├── transactions/
│       ├── categories/
│       └── reports/
├── components/
│   ├── ui/                  # shadcn/ui 컴포넌트
│   ├── layout/              # 레이아웃 컴포넌트
│   ├── budget/              # 예산 관련 컴포넌트
│   ├── expense/             # 지출 관련 컴포넌트
│   ├── transaction/         # 출납 관련 컴포넌트
│   └── approval/            # 결재 관련 컴포넌트
├── hooks/                   # Custom React Hooks
│   ├── useBudgets.ts
│   ├── useExpenses.ts
│   ├── useTransactions.ts
│   └── useApprovals.ts
├── lib/                     # 유틸리티
│   ├── db.ts               # Prisma client
│   ├── permissions.ts       # 권한 관리
│   ├── approval-workflow.ts # 결재 워크플로우
│   ├── balance.ts          # 잔액 계산
│   └── validations/        # Zod 스키마
└── types/                   # TypeScript 타입
```

---

## 2. 데이터베이스 설계

### 2.1 ERD (Entity Relationship Diagram)
```
┌──────────────┐     ┌─────────────────┐     ┌──────────────┐
│     User     │     │  BudgetCategory │     │    Budget    │
├──────────────┤     ├─────────────────┤     ├──────────────┤
│ id (PK)      │     │ id (PK)         │     │ id (PK)      │
│ email        │     │ name            │     │ year         │
│ name         │     │ code (unique)   │     │ quarter      │
│ password     │     │ parentId (FK)   │◄────│ categoryId   │
│ role         │     └────────┬────────┘     │ amount       │
│ teamId (FK)  │              │              │ status       │
└──────┬───────┘              │              └──────────────┘
       │                      │
       │              ┌───────▼───────┐
       │              │    Expense    │
       │              ├───────────────┤
       └──────────────│ requesterId   │
                      │ categoryId    │
                      │ title         │
                      │ amount        │
                      │ status        │
                      └───────┬───────┘
                              │
              ┌───────────────┼───────────────┐
              │               │               │
      ┌───────▼───────┐ ┌─────▼─────┐ ┌───────▼───────┐
      │   Approval    │ │Attachment │ │  Transaction  │
      ├───────────────┤ ├───────────┤ ├───────────────┤
      │ expenseId(FK) │ │ expenseId │ │ expenseId(FK) │
      │ approverId(FK)│ │ filename  │ │ date          │
      │ status        │ │ url       │ │ type          │
      │ step          │ │ mimeType  │ │ amount        │
      │ comment       │ └───────────┘ │ balance       │
      └───────────────┘               │ paymentMethod │
                                      └───────────────┘
```

### 2.2 주요 Enum 타입
```typescript
// 사용자 역할
enum Role {
  ADMIN       // 시스템 관리자 - 모든 권한
  ACCOUNTANT  // 회계 담당 - 출납/보고서 관리
  LEADER      // 팀장 - 결재 권한
  MEMBER      // 일반 직원 - 지출 신청
  VIEWER      // 조회 전용
}

// 예산 상태
enum BudgetStatus {
  DRAFT     // 초안
  PENDING   // 승인 대기
  APPROVED  // 승인됨
  REJECTED  // 반려됨
}

// 지출 상태
enum ExpenseStatus {
  PENDING   // 승인 대기
  APPROVED  // 승인됨
  REJECTED  // 반려됨
  PAID      // 지급 완료
}

// 거래 유형
enum TransactionType {
  INCOME    // 수입
  EXPENSE   // 지출
}

// 결제 방법
enum PaymentMethod {
  CASH      // 현금
  CARD      // 카드
  TRANSFER  // 이체
}
```

---

## 3. API 설계

### 3.1 인증 API
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/login` | 로그인 |
| POST | `/api/auth/register` | 회원가입 |
| POST | `/api/auth/logout` | 로그아웃 |
| GET | `/api/auth/session` | 세션 조회 |

### 3.2 예산 API
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/budgets` | 예산 목록 | MEMBER+ |
| POST | `/api/budgets` | 예산 생성 | ACCOUNTANT+ |
| GET | `/api/budgets/:id` | 예산 상세 | MEMBER+ |
| PATCH | `/api/budgets/:id` | 예산 수정 | ACCOUNTANT+ |
| DELETE | `/api/budgets/:id` | 예산 삭제 | ADMIN |
| POST | `/api/budgets/:id/approve` | 예산 승인 | ADMIN |
| POST | `/api/budgets/:id/reject` | 예산 반려 | ADMIN |

### 3.3 지출 API
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/expenses` | 지출 목록 | MEMBER+ |
| POST | `/api/expenses` | 지출 신청 | MEMBER+ |
| GET | `/api/expenses/:id` | 지출 상세 | MEMBER+ |
| PATCH | `/api/expenses/:id` | 지출 수정 | Owner |
| DELETE | `/api/expenses/:id` | 지출 삭제 | Owner/ADMIN |
| POST | `/api/expenses/:id/approve` | 지출 승인 | LEADER+ |
| POST | `/api/expenses/:id/reject` | 지출 반려 | LEADER+ |
| POST | `/api/expenses/:id/cancel` | 지출 취소 | Owner |
| GET | `/api/expenses/pending-approvals` | 승인 대기 목록 | LEADER+ |

### 3.4 출납 API
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/transactions` | 출납 목록 | ACCOUNTANT+ |
| POST | `/api/transactions` | 출납 등록 | ACCOUNTANT+ |
| GET | `/api/transactions/:id` | 출납 상세 | ACCOUNTANT+ |
| PATCH | `/api/transactions/:id` | 출납 수정 | ACCOUNTANT+ |
| DELETE | `/api/transactions/:id` | 출납 삭제 | ADMIN |
| GET | `/api/transactions/summary` | 요약 통계 | ACCOUNTANT+ |
| POST | `/api/transactions/from-expense` | 지출→출납 연결 | ACCOUNTANT+ |

### 3.5 카테고리 API
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/categories` | 카테고리 목록 | MEMBER+ |
| POST | `/api/categories` | 카테고리 생성 | ADMIN |
| PATCH | `/api/categories/:id` | 카테고리 수정 | ADMIN |
| DELETE | `/api/categories/:id` | 카테고리 삭제 | ADMIN |

### 3.6 보고서 API
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/reports/summary` | 요약 보고서 | ACCOUNTANT+ |
| GET | `/api/reports/budget-execution` | 예산 집행 현황 | ACCOUNTANT+ |
| GET | `/api/reports/by-category` | 카테고리별 분석 | ACCOUNTANT+ |
| GET | `/api/reports/income-expense` | 수입/지출 분석 | ACCOUNTANT+ |
| GET | `/api/reports/payment-method` | 결제 방법별 분석 | ACCOUNTANT+ |
| GET | `/api/reports/export` | 엑셀 내보내기 | ACCOUNTANT+ |

---

## 4. 컴포넌트 설계

### 4.1 레이아웃 컴포넌트
```
components/layout/
├── Sidebar.tsx           # 사이드바 네비게이션
├── Header.tsx            # 상단 헤더 (검색, 알림, 프로필)
├── DashboardLayout.tsx   # 대시보드 레이아웃 래퍼
└── AuthLayout.tsx        # 인증 페이지 레이아웃
```

### 4.2 예산 컴포넌트
```
components/budget/
├── BudgetTable.tsx       # 예산 목록 테이블
├── BudgetForm.tsx        # 예산 등록/수정 폼
├── BudgetCard.tsx        # 예산 요약 카드
└── BudgetStatusBadge.tsx # 상태 뱃지
```

### 4.3 지출 컴포넌트
```
components/expense/
├── ExpenseTable.tsx      # 지출 목록 테이블
├── ExpenseForm.tsx       # 지출 신청 폼
├── ExpenseDetail.tsx     # 지출 상세 보기
├── AttachmentList.tsx    # 첨부파일 목록
└── ApprovalTimeline.tsx  # 결재 진행 타임라인
```

### 4.4 출납 컴포넌트
```
components/transaction/
├── TransactionTable.tsx      # 출납 목록 테이블
├── TransactionForm.tsx       # 출납 등록/수정 폼
├── TransactionSummaryCard.tsx # 요약 통계 카드
└── TransactionFilters.tsx    # 검색 및 필터
```

### 4.5 결재 컴포넌트
```
components/approval/
├── PendingApprovalCard.tsx   # 승인 대기 카드
├── ApprovalDialog.tsx        # 승인/반려 다이얼로그
└── ApprovalHistoryList.tsx   # 결재 이력 목록
```

---

## 5. 결재 워크플로우 설계

### 5.1 워크플로우 규칙
```typescript
// lib/approval-workflow.ts

const APPROVAL_WORKFLOW = {
  SMALL: {          // 100만원 미만
    steps: 1,
    approvers: ['LEADER']
  },
  MEDIUM: {         // 100만원 ~ 500만원
    steps: 2,
    approvers: ['LEADER', 'ACCOUNTANT']
  },
  LARGE: {          // 500만원 이상
    steps: 3,
    approvers: ['LEADER', 'ACCOUNTANT', 'ADMIN']
  },
  URGENT: {         // 긴급
    steps: 1,
    approvers: ['ADMIN']
  }
};
```

### 5.2 워크플로우 상태 전이
```
[PENDING] ──approve──> [step < required] ──approve──> [APPROVED]
    │                         │
    └──reject──> [REJECTED]   └──reject──> [REJECTED]
                              │
                    [APPROVED] ──pay──> [PAID]
```

---

## 6. 잔액 계산 로직

### 6.1 잔액 계산 함수
```typescript
// lib/balance.ts

async function calculateNewBalance(
  date: Date,
  amount: Decimal,
  type: TransactionType
): Promise<Decimal> {
  // 해당 날짜 이전의 마지막 잔액 조회
  const previousTransaction = await prisma.transaction.findFirst({
    where: { date: { lt: date } },
    orderBy: { date: 'desc' }
  });

  const previousBalance = previousTransaction?.balance ?? new Decimal(50000000);

  return type === 'INCOME'
    ? previousBalance.add(amount)
    : previousBalance.sub(amount);
}
```

### 6.2 잔액 재계산 (트리거)
```typescript
// 거래 수정/삭제 시 이후 모든 거래의 잔액 재계산
async function recalculateBalancesFrom(date: Date): Promise<void> {
  const transactions = await prisma.transaction.findMany({
    where: { date: { gte: date } },
    orderBy: { date: 'asc' }
  });

  let runningBalance = // 이전 잔액

  for (const tx of transactions) {
    runningBalance = tx.type === 'INCOME'
      ? runningBalance.add(tx.amount)
      : runningBalance.sub(tx.amount);

    await prisma.transaction.update({
      where: { id: tx.id },
      data: { balance: runningBalance }
    });
  }
}
```

---

## 7. 권한 관리 설계

### 7.1 권한 매트릭스
| 기능 | ADMIN | ACCOUNTANT | LEADER | MEMBER | VIEWER |
|------|-------|------------|--------|--------|--------|
| 예산 조회 | O | O | O | O | O |
| 예산 생성/수정 | O | O | X | X | X |
| 예산 승인 | O | X | X | X | X |
| 지출 신청 | O | O | O | O | X |
| 지출 승인 | O | O | O | X | X |
| 출납 관리 | O | O | X | X | X |
| 보고서 조회 | O | O | O | X | X |
| 사용자 관리 | O | X | X | X | X |
| 카테고리 관리 | O | X | X | X | X |

### 7.2 권한 체크 함수
```typescript
// lib/permissions.ts

const PERMISSIONS = {
  BUDGET_VIEW: ['ADMIN', 'ACCOUNTANT', 'LEADER', 'MEMBER', 'VIEWER'],
  BUDGET_CREATE: ['ADMIN', 'ACCOUNTANT'],
  BUDGET_APPROVE: ['ADMIN'],
  EXPENSE_CREATE: ['ADMIN', 'ACCOUNTANT', 'LEADER', 'MEMBER'],
  EXPENSE_APPROVE: ['ADMIN', 'ACCOUNTANT', 'LEADER'],
  TRANSACTION_MANAGE: ['ADMIN', 'ACCOUNTANT'],
  SETTINGS_MANAGE: ['ADMIN'],
};

function hasPermission(role: Role, permission: keyof typeof PERMISSIONS): boolean {
  return PERMISSIONS[permission].includes(role);
}
```

---

## 8. UI/UX 가이드라인

### 8.1 디자인 시스템
- **Primary Color**: Slate (중립적, 비즈니스 톤)
- **Success Color**: Green (수입, 승인)
- **Danger Color**: Rose (지출, 반려)
- **Font**: Noto Sans KR (Google Fonts)
- **Icon**: Lucide Icons

### 8.2 반응형 브레이크포인트
| 크기 | 너비 | 레이아웃 |
|------|------|----------|
| sm | < 640px | 모바일 (사이드바 숨김) |
| md | 640-1024px | 태블릿 (축소된 사이드바) |
| lg | > 1024px | 데스크톱 (전체 사이드바) |

### 8.3 컴포넌트 스타일 가이드
- **카드**: 그라데이션 배경, 부드러운 그림자
- **테이블**: 둥근 모서리, 호버 효과
- **버튼**: 크기별 일관성 유지
- **폰트 크기**: text-xs ~ text-lg (과도하게 크지 않게)

---

## 9. 테스트 전략

### 9.1 단위 테스트
- 잔액 계산 로직
- 권한 체크 함수
- 워크플로우 상태 전이

### 9.2 통합 테스트
- API 엔드포인트
- 결재 워크플로우 시나리오

### 9.3 E2E 테스트
- 지출 신청 → 승인 → 출납 등록 플로우
- 로그인 → 대시보드 접근 플로우

---

## 10. 배포 전략

### 10.1 환경 구성
| 환경 | URL | 용도 |
|------|-----|------|
| Development | localhost:3000 | 개발 |
| Staging | staging.example.com | QA |
| Production | app.example.com | 운영 |

### 10.2 CI/CD 파이프라인
```
Push → Lint → Type Check → Build → Deploy (Vercel)
```

---

*Design document generated by PDCA workflow*
*Last updated: 2026-02-06*

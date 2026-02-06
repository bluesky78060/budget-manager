# 아키텍처 문서

## 개요

예산 통합 관리 시스템은 현대적인 웹 기술 스택을 기반으로 한 풀스택 애플리케이션입니다. 클라이언트-서버 아키텍처로 설계되었으며, RESTful API를 통해 통신합니다.

## 시스템 아키텍처

```
┌─────────────────────────────────────────────────────────────┐
│                     Client Layer                            │
│  ┌──────────────────────────────────────────────────────┐   │
│  │  React 19 Application                               │   │
│  │  - Dashboard                                          │   │
│  │  - Budget Management                                 │   │
│  │  - Expense Management                                │   │
│  │  - Transaction Management                            │   │
│  │  - Reports & Analytics                               │   │
│  └──────────────────────────────────────────────────────┘   │
│                        (Next.js)                             │
└─────────────────────────────────────────────────────────────┘
                           |
                    REST API / HTTP
                           |
┌─────────────────────────────────────────────────────────────┐
│                    Server Layer                             │
│  ┌──────────────────────────────────────────────────────┐   │
│  │  Next.js API Routes                                 │   │
│  │  - /api/budgets           (Budget Management)        │   │
│  │  - /api/expenses          (Expense Management)       │   │
│  │  - /api/transactions      (Transaction Management)   │   │
│  │  - /api/reports           (Reports)                  │   │
│  │  - /api/users             (User Management)          │   │
│  │  - /api/auth              (Authentication)           │   │
│  └──────────────────────────────────────────────────────┘   │
│                                                              │
│  ┌──────────────────────────────────────────────────────┐   │
│  │  NextAuth.js v5 (Authentication & Authorization)    │   │
│  │  - Session Management                                │   │
│  │  - Role-based Access Control                         │   │
│  │  - Password Authentication                           │   │
│  └──────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
                           |
                      SQL Queries
                           |
┌─────────────────────────────────────────────────────────────┐
│               Data Access Layer                             │
│  ┌──────────────────────────────────────────────────────┐   │
│  │  Prisma ORM                                          │   │
│  │  - Query Builder                                     │   │
│  │  - Migration Management                              │   │
│  │  - Type-safe Database Access                         │   │
│  └──────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
                           |
                           |
┌─────────────────────────────────────────────────────────────┐
│              Database Layer                                 │
│  ┌──────────────────────────────────────────────────────┐   │
│  │  PostgreSQL 16                                       │   │
│  │  - Relational Data Storage                           │   │
│  │  - ACID Compliance                                   │   │
│  │  - Transaction Support                               │   │
│  └──────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
```

## 기술 스택 상세

### 프론트엔드

| 기술 | 버전 | 역할 |
|------|------|------|
| React | 19.2.3 | UI 라이브러리, 컴포넌트 기반 개발 |
| Next.js | 16.1.6 | 풀스택 프레임워크, 파일 기반 라우팅 |
| TypeScript | 5.x | 정적 타입 검사, 개발 생산성 향상 |
| Tailwind CSS | 4.x | 유틸리티 기반 CSS 스타일링 |
| shadcn/ui | - | 재사용 가능한 UI 컴포넌트 라이브러리 |
| React Hook Form | 7.71.1 | 폼 상태 관리, 성능 최적화 |
| Zod | 4.3.6 | 런타임 스키마 검증 |
| Recharts | 3.7.0 | 데이터 시각화, 차트 렌더링 |
| date-fns | 4.1.0 | 날짜 조작 및 포맷팅 |
| Sonner | 2.0.7 | 토스트 알림 UI |

### 백엔드

| 기술 | 버전 | 역할 |
|------|------|------|
| Next.js API Routes | 16.1.6 | RESTful API 서버 |
| NextAuth.js | 5.0.0-beta.30 | 인증 및 세션 관리 |
| Prisma | 5.10.0 | ORM, 타입 안전 데이터 접근 |

### 데이터베이스

| 기술 | 버전 | 역할 |
|------|------|------|
| PostgreSQL | 16 | 관계형 데이터베이스 |
| Prisma Client | 5.10.0 | 데이터베이스 접근 계층 |

### 개발 도구

| 도구 | 역할 |
|-----|------|
| ESLint | 코드 품질 검사 |
| Prettier | 코드 포맷팅 |
| TypeScript Compiler | 타입 검사 및 트랜스파일 |

## 데이터 모델

### 핵심 엔티티

#### Users (사용자)
```typescript
model User {
  id        String      // 고유 ID (CUID)
  email     String      // 이메일 (고유)
  name      String      // 이름
  password  String?     // 해시된 비밀번호
  image     String?     // 프로필 이미지 URL
  role      Role        // 권한 (ADMIN, ACCOUNTANT, LEADER, MEMBER, VIEWER)
  teamId    String?     // 팀 ID
  team      Team?       // 팀 관계

  // 관계
  expenses    Expense[]      // 작성한 지출 요청
  approvals   Approval[]     // 승인한 지출
  auditLogs   AuditLog[]     // 수행한 작업 기록

  // 타임스탬프
  createdAt   DateTime
  updatedAt   DateTime
}
```

#### BudgetCategory (예산 항목)
```typescript
model BudgetCategory {
  id        String              // 고유 ID
  name      String              // 항목명
  code      String              // 항목 코드 (고유)
  parentId  String?             // 상위 항목 ID (계층 구조)
  parent    BudgetCategory?    // 상위 항목 관계
  children  BudgetCategory[]   // 하위 항목 목록

  // 관계
  budgets   Budget[]
  expenses  Expense[]

  // 타임스탬프
  createdAt   DateTime
  updatedAt   DateTime
}
```

#### Budget (예산)
```typescript
model Budget {
  id          String          // 고유 ID
  year        Int             // 연도
  quarter     Int?            // 분기 (1-4, null이면 연간)
  categoryId  String          // 예산 항목 ID
  category    BudgetCategory  // 예산 항목
  amount      Decimal         // 예산 금액
  status      BudgetStatus    // 상태 (DRAFT, PENDING, APPROVED, REJECTED)
  note        String?         // 비고

  // 타임스탬프
  createdAt   DateTime
  updatedAt   DateTime

  // 제약
  @@unique([year, quarter, categoryId])  // 연도-분기-항목 조합 고유
}
```

#### Expense (지출 요청)
```typescript
model Expense {
  id          String          // 고유 ID
  title       String          // 제목
  description String?         // 설명
  amount      Decimal         // 지출 금액
  categoryId  String          // 예산 항목 ID
  category    BudgetCategory  // 예산 항목
  requesterId String          // 요청자 ID
  requester   User            // 요청자
  status      ExpenseStatus   // 상태 (PENDING, APPROVED, REJECTED, PAID)
  isUrgent    Boolean         // 긴급 여부

  // 관계
  attachments Attachment[]    // 첨부 파일
  approvals   Approval[]      // 승인 이력
  transaction Transaction?    // 거래 기록

  // 타임스탬프
  createdAt   DateTime
  updatedAt   DateTime
}
```

#### Transaction (거래)
```typescript
model Transaction {
  id            String          // 고유 ID
  date          DateTime        // 거래 일자
  type          TransactionType // 유형 (INCOME, EXPENSE)
  amount        Decimal         // 금액
  description   String          // 설명
  paymentMethod PaymentMethod   // 결제 수단 (CASH, CARD, TRANSFER)
  balance       Decimal         // 잔액

  expenseId     String?         // 연결된 지출 ID
  expense       Expense?        // 연결된 지출

  // 관계
  attachments   Attachment[]    // 첨부 파일

  // 타임스탬프
  createdAt     DateTime
  updatedAt     DateTime

  // 인덱스
  @@index([date])
}
```

#### Approval (승인 이력)
```typescript
model Approval {
  id        String          // 고유 ID
  expenseId String          // 지출 ID
  expense   Expense         // 지출
  approverId String         // 승인자 ID
  approver  User            // 승인자
  status    ApprovalAction  // 상태 (APPROVED, REJECTED)
  comment   String?         // 댓글
  step      Int             // 승인 단계

  // 타임스탬프
  createdAt DateTime
}
```

#### Attachment (첨부 파일)
```typescript
model Attachment {
  id            String        // 고유 ID
  filename      String        // 저장된 파일명
  originalName  String        // 원본 파일명
  url           String        // 파일 URL
  mimeType      String        // MIME 타입
  size          Int           // 파일 크기 (bytes)

  expenseId     String?       // 지출 ID
  expense       Expense?      // 지출
  transactionId String?       // 거래 ID
  transaction   Transaction?  // 거래

  // 타임스탐프
  createdAt     DateTime
}
```

#### AuditLog (감사 로그)
```typescript
model AuditLog {
  id        String        // 고유 ID
  userId    String        // 사용자 ID
  user      User          // 사용자
  action    String        // 동작 (CREATE, UPDATE, DELETE)
  tableName String        // 테이블명
  recordId  String        // 레코드 ID
  oldData   Json?         // 이전 데이터
  newData   Json?         // 새 데이터

  // 타임스탐프
  createdAt DateTime

  // 인덱스
  @@index([tableName, recordId])
  @@index([userId])
}
```

### 데이터 관계도

```
┌─────────────┐
│   Users     │
└──────┬──────┘
       │
       ├─ 1:N → Expenses (요청자)
       ├─ 1:N → Approvals (승인자)
       ├─ 1:N → AuditLogs
       └─ N:1 ← Teams

┌─────────────────────┐
│ BudgetCategories    │
└──────┬──────────────┘
       │
       ├─ Self: N:1 (parentId) - 계층 구조
       ├─ 1:N → Budgets
       └─ 1:N → Expenses

┌──────────┐
│ Budgets  │
└──────────┘
       │
       └─ N:1 → BudgetCategories

┌──────────┐
│ Expenses │
└──────┬───┘
       │
       ├─ N:1 → Users (요청자)
       ├─ N:1 → BudgetCategories
       ├─ 1:N → Attachments
       ├─ 1:N → Approvals
       └─ 1:1 → Transactions

┌──────────────┐
│ Transactions │
└──────┬───────┘
       │
       ├─ 1:1 → Expenses
       ├─ 1:N → Attachments
       └─ @index([date])

┌──────────────┐
│ Attachments  │
└──────────────┘
       │
       ├─ N:1 → Expenses
       └─ N:1 → Transactions

┌────────────┐
│ Approvals  │
└────────────┘
       │
       ├─ N:1 → Expenses
       └─ N:1 → Users (승인자)

┌──────────────┐
│ AuditLogs    │
└──────────────┘
       │
       └─ N:1 → Users
```

## API 아키텍처

### RESTful 엔드포인트 구조

```
/api
├── /budgets
│   ├── GET     - 예산 목록 조회
│   ├── POST    - 예산 생성
│   ├── /:id
│   │   ├── GET    - 예산 상세 조회
│   │   ├── PUT    - 예산 수정
│   │   ├── /approve    POST - 예산 승인
│   │   └── /reject     POST - 예산 반려
│   └── /categories
│       ├── GET        - 예산 항목 조회
│       ├── POST       - 예산 항목 생성
│       └── /:id
│           ├── GET    - 항목 상세 조회
│           ├── PUT    - 항목 수정
│           └── DELETE - 항목 삭제
│
├── /expenses
│   ├── GET          - 지출 목록 조회
│   ├── POST         - 지출 요청 생성
│   ├── /pending-approvals  GET - 승인 대기 목록
│   ├── /:id
│   │   ├── GET                 - 지출 상세 조회
│   │   ├── PUT                 - 지출 수정
│   │   ├── /approve       POST - 지출 승인
│   │   ├── /reject        POST - 지출 반려
│   │   ├── /cancel        POST - 지출 취소
│   │   ├── /approval-history   GET - 승인 이력
│   │   └── /attachments
│   │       ├── GET        - 첨부 파일 목록
│   │       └── POST       - 파일 업로드
│   └── /from-expense      POST - 지출에서 거래 생성
│
├── /transactions
│   ├── GET            - 거래 목록 조회
│   ├── POST           - 거래 생성
│   ├── /summary       GET - 거래 요약 (수입/지출)
│   └── /:id
│       ├── GET        - 거래 상세 조회
│       ├── PUT        - 거래 수정
│       └── DELETE     - 거래 삭제
│
├── /reports
│   ├── /summary                 GET - 전체 요약
│   ├── /budget-execution        GET - 예산 실행률
│   ├── /income-expense          GET - 수입/지출 현황
│   ├── /category                GET - 카테고리별 분석
│   ├── /by-category             GET - 카테고리별 추이
│   ├── /payment-method          GET - 결제 수단별 분석
│   └── /export                  POST - 보고서 내보내기
│
├── /users
│   ├── GET            - 사용자 목록 조회
│   ├── POST           - 사용자 생성
│   └── /:id
│       ├── GET        - 사용자 상세 조회
│       ├── PUT        - 사용자 정보 수정
│       └── DELETE     - 사용자 삭제
│
├── /attachments
│   ├── POST           - 파일 업로드
│   └── /:id
│       ├── GET        - 파일 다운로드
│       └── DELETE     - 파일 삭제
│
├── /dashboard
│   └── GET            - 대시보드 데이터 조회
│
└── /auth
    └── /session       GET - 현재 세션 조회
```

### 인증 및 권한 체계

#### 권한 등급

| 권한 | 설명 | 주요 권한 |
|------|------|----------|
| ADMIN | 관리자 | 모든 기능, 사용자 관리, 최종 승인 |
| ACCOUNTANT | 회계 담당자 | 입출금 기록, 지출 승인, 보고서 생성 |
| LEADER | 팀장 | 팀 지출 승인, 팀 예산 조회 |
| MEMBER | 일반 회원 | 지출 요청, 본인 요청 조회, 대시보드 |
| VIEWER | 열람자 | 대시보드 및 보고서 읽기 전용 |

#### 접근 제어 규칙

- **인증 필수**: 모든 `/api` 엔드포인트는 유효한 세션 필수
- **권한 검사**: 각 엔드포인트는 최소 필수 권한 검사
  - 예산 승인: ADMIN, ACCOUNTANT만 가능
  - 지출 승인: ACCOUNTANT, LEADER 이상만 가능
  - 거래 기록: ACCOUNTANT만 가능
  - 보고서: VIEWER 이상 모두 가능 (읽기 전용)

#### NextAuth.js 설정

```typescript
// 인증 제공자: Credentials (비밀번호)
// 세션 전략: Database (Prisma Adapter 사용)
// 콜백:
// - authorize: 로그인 자격 증명 검증
// - signIn: 로그인 가능 여부 확인
// - callback: 세션/JWT 데이터 커스터마이징
```

## 파일 구조

### src/app 구조

```
src/app/
├── (dashboard)/
│   ├── layout.tsx              # 대시보드 레이아웃
│   ├── page.tsx                # 메인 대시보드
│   ├── budgets/
│   │   ├── page.tsx            # 예산 목록
│   │   ├── [id]/               # 예산 상세
│   │   └── new/                # 예산 생성
│   ├── expenses/
│   │   ├── page.tsx            # 지출 목록
│   │   ├── [id]/               # 지출 상세
│   │   └── new/                # 지출 요청
│   ├── transactions/
│   │   ├── page.tsx            # 거래 목록
│   │   ├── [id]/               # 거래 상세
│   │   └── new/                # 거래 생성
│   └── reports/
│       ├── page.tsx            # 보고서 목록
│       ├── summary/            # 요약 보고서
│       ├── budget-execution/   # 예산 실행률
│       └── ...
├── api/                        # API 라우트
│   ├── budgets/
│   ├── expenses/
│   ├── transactions/
│   ├── reports/
│   ├── users/
│   ├── attachments/
│   ├── auth/
│   └── dashboard/
├── auth/
│   ├── signin/
│   ├── signup/
│   └── [...]auth related
└── layout.tsx                  # 전역 레이아웃
```

### src/components 구조

```
src/components/
├── ui/                         # shadcn/ui 컴포넌트
│   ├── button.tsx
│   ├── card.tsx
│   ├── input.tsx
│   ├── select.tsx
│   ├── table.tsx
│   ├── chart.tsx
│   └── ...
├── dashboard/
│   ├── overview.tsx            # 대시보드 개요
│   ├── recent-transactions.tsx # 최근 거래
│   └── charts.tsx              # 대시보드 차트
├── budgets/
│   ├── budget-form.tsx         # 예산 폼
│   ├── budget-table.tsx        # 예산 테이블
│   ├── category-tree.tsx       # 항목 트리
│   └── execution-chart.tsx     # 집행률 차트
├── expenses/
│   ├── expense-form.tsx        # 지출 폼
│   ├── expense-table.tsx       # 지출 테이블
│   ├── approval-dialog.tsx     # 승인 다이얼로그
│   └── status-badge.tsx        # 상태 배지
└── ...
```

## 보안 고려사항

### 인증 보안
- 비밀번호 해싱: bcryptjs 사용
- 세션 관리: NextAuth.js secure cookies
- CSRF 보호: 자동 토큰 검증

### 데이터 보안
- SQL Injection 방지: Prisma의 파라미터화된 쿼리
- 권한 검사: 모든 API에서 사용자 권한 검증
- 감사 로그: 모든 변경 사항 기록

### API 보안
- HTTPS 필수 (프로덕션)
- CORS 설정: 같은 출처만 허용
- Rate Limiting: DDoS 방지 (프로덕션)

## 성능 최적화

### 데이터베이스
- 인덱싱: `date`, `userId`, `tableName-recordId` 복합 인덱스
- 조인 최소화: Prisma의 선택적 관계 로딩
- 쿼리 최적화: N+1 쿼리 방지

### 프론트엔드
- 코드 분할: Next.js 동적 임포트
- 이미지 최적화: Next.js Image 컴포넌트
- 번들 최소화: Tree-shaking

### 캐싱 전략
- 서버 사이드 렌더링: Next.js default
- 클라이언트 캐싱: React Query (선택적)
- API 응답 캐싱: `Cache-Control` 헤더

## 배포 및 확장성

### 확장 포인트
- **데이터베이스**: PostgreSQL 읽기 레플리카 추가
- **API**: 로드 밸런서 뒤의 여러 인스턴스
- **스토리지**: AWS S3 또는 Cloudflare R2 연동
- **캐싱**: Redis 캐시 계층 추가

### 모니터링
- 로깅: 구조화된 로깅 (pino, winston)
- 성능: Next.js Analytics
- 에러 추적: Sentry 통합

## 향후 개선 사항

- 실시간 알림: WebSocket (Socket.io)
- 오프라인 지원: Service Workers
- 모바일 앱: React Native 또는 Expo
- 다국어 지원: i18n 라이브러리
- 고급 분석: ML 기반 예산 추천

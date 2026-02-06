# API 문서

## 개요

이 문서는 예산 통합 관리 시스템의 모든 REST API 엔드포인트를 설명합니다.

### 기본 정보

- **Base URL**: `http://localhost:3000/api` (개발) / `https://budget-manager.example.com/api` (프로덕션)
- **인증**: NextAuth.js 세션 기반 (쿠키)
- **응답 형식**: JSON
- **API 버전**: v1

### 인증

모든 API 엔드포인트는 유효한 NextAuth.js 세션을 필요로 합니다.

```javascript
// 요청 시 자동으로 쿠키에 세션이 포함됩니다 (Same-Origin)
fetch('/api/budgets', {
  credentials: 'include'
})
```

### 에러 응답

모든 에러는 다음 형식을 따릅니다:

```json
{
  "error": "에러 메시지",
  "status": 400
}
```

| 상태 코드 | 의미 |
|----------|------|
| 400 | Bad Request - 요청 형식 오류 |
| 401 | Unauthorized - 인증 필요 |
| 403 | Forbidden - 권한 부족 |
| 404 | Not Found - 리소스 없음 |
| 500 | Internal Server Error - 서버 오류 |

---

## 예산 API

### 예산 목록 조회

```
GET /budgets
```

연간 또는 분기별 예산 목록을 조회합니다.

#### 쿼리 파라미터

| 파라미터 | 타입 | 필수 | 설명 |
|---------|------|------|------|
| year | number | O | 연도 (예: 2025) |
| quarter | number? | X | 분기 (1-4, 생략 시 연간 예산) |
| categoryId | string? | X | 특정 항목만 조회 |
| status | string? | X | 상태 필터 (DRAFT, PENDING, APPROVED, REJECTED) |

#### 응답 예시

```json
{
  "data": [
    {
      "id": "budget_123abc",
      "year": 2025,
      "quarter": 1,
      "categoryId": "cat_001",
      "category": {
        "id": "cat_001",
        "name": "인건비",
        "code": "100"
      },
      "amount": "5000000",
      "status": "APPROVED",
      "note": "Q1 예산",
      "createdAt": "2025-01-15T10:30:00Z",
      "updatedAt": "2025-01-20T14:22:00Z"
    }
  ],
  "total": 1
}
```

### 예산 생성

```
POST /budgets
```

새로운 예산을 생성합니다. ADMIN 또는 ACCOUNTANT 권한 필요.

#### 요청 본문

```json
{
  "year": 2025,
  "quarter": 1,
  "categoryId": "cat_001",
  "amount": "5000000",
  "note": "Q1 예산"
}
```

#### 응답 예시

```json
{
  "id": "budget_123abc",
  "year": 2025,
  "quarter": 1,
  "categoryId": "cat_001",
  "amount": "5000000",
  "status": "DRAFT",
  "note": "Q1 예산",
  "createdAt": "2025-01-15T10:30:00Z",
  "updatedAt": "2025-01-15T10:30:00Z"
}
```

### 예산 상세 조회

```
GET /budgets/:id
```

특정 예산의 상세 정보를 조회합니다.

#### 응답 예시

```json
{
  "id": "budget_123abc",
  "year": 2025,
  "quarter": 1,
  "categoryId": "cat_001",
  "category": {
    "id": "cat_001",
    "name": "인건비",
    "code": "100"
  },
  "amount": "5000000",
  "status": "PENDING",
  "note": "Q1 예산",
  "createdAt": "2025-01-15T10:30:00Z",
  "updatedAt": "2025-01-20T14:22:00Z"
}
```

### 예산 수정

```
PUT /budgets/:id
```

기본 상태인 DRAFT 예산만 수정 가능합니다.

#### 요청 본문

```json
{
  "amount": "5500000",
  "note": "수정된 Q1 예산"
}
```

### 예산 승인

```
POST /budgets/:id/approve
```

DRAFT 또는 PENDING 상태 예산을 승인합니다. ADMIN 권한 필요.

#### 요청 본문

```json
{
  "comment": "승인합니다"
}
```

#### 응답

```json
{
  "id": "budget_123abc",
  "status": "APPROVED",
  "updatedAt": "2025-01-20T14:22:00Z"
}
```

### 예산 반려

```
POST /budgets/:id/reject
```

PENDING 상태 예산을 반려합니다. ADMIN 권한 필요.

#### 요청 본문

```json
{
  "comment": "조정 필요합니다"
}
```

---

## 지출 API

### 지출 목록 조회

```
GET /expenses
```

지출 요청 목록을 조회합니다.

#### 쿼리 파라미터

| 파라미터 | 타입 | 필수 | 설명 |
|---------|------|------|------|
| status | string? | X | 상태 필터 (PENDING, APPROVED, REJECTED, PAID) |
| categoryId | string? | X | 항목별 필터 |
| requesterId | string? | X | 요청자별 필터 |
| startDate | string? | X | 시작 날짜 (ISO 8601) |
| endDate | string? | X | 종료 날짜 (ISO 8601) |
| sortBy | string? | X | 정렬 기준 (date, amount, title) |
| page | number? | X | 페이지 (기본값: 1) |
| limit | number? | X | 페이지 크기 (기본값: 20) |

#### 응답 예시

```json
{
  "data": [
    {
      "id": "exp_456def",
      "title": "사무용품 구매",
      "description": "모니터, 키보드 구매",
      "amount": "500000",
      "categoryId": "cat_002",
      "category": {
        "id": "cat_002",
        "name": "운영비",
        "code": "200"
      },
      "requesterId": "user_789",
      "requester": {
        "id": "user_789",
        "name": "김철수",
        "email": "kim@example.com"
      },
      "status": "PENDING",
      "isUrgent": false,
      "createdAt": "2025-02-01T09:15:00Z",
      "updatedAt": "2025-02-01T09:15:00Z"
    }
  ],
  "total": 1,
  "page": 1,
  "totalPages": 1
}
```

### 지출 요청 생성

```
POST /expenses
```

새로운 지출 요청을 생성합니다. MEMBER 이상 권한 필요.

#### 요청 본문

```json
{
  "title": "사무용품 구매",
  "description": "모니터, 키보드 구매",
  "amount": "500000",
  "categoryId": "cat_002",
  "isUrgent": false
}
```

#### 응답 예시

```json
{
  "id": "exp_456def",
  "title": "사무용품 구매",
  "description": "모니터, 키보드 구매",
  "amount": "500000",
  "categoryId": "cat_002",
  "requesterId": "user_current",
  "status": "PENDING",
  "isUrgent": false,
  "createdAt": "2025-02-01T09:15:00Z",
  "updatedAt": "2025-02-01T09:15:00Z"
}
```

### 지출 상세 조회

```
GET /expenses/:id
```

특정 지출 요청의 상세 정보와 첨부 파일, 승인 이력을 조회합니다.

#### 응답 예시

```json
{
  "id": "exp_456def",
  "title": "사무용품 구매",
  "description": "모니터, 키보드 구매",
  "amount": "500000",
  "categoryId": "cat_002",
  "category": { ... },
  "requesterId": "user_789",
  "requester": { ... },
  "status": "PENDING",
  "isUrgent": false,
  "attachments": [
    {
      "id": "att_111",
      "filename": "receipt_123.pdf",
      "originalName": "영수증.pdf",
      "url": "https://storage.example.com/att_111",
      "mimeType": "application/pdf",
      "size": 102400,
      "createdAt": "2025-02-01T09:20:00Z"
    }
  ],
  "approvals": [
    {
      "id": "apr_001",
      "approverId": "user_leader",
      "approver": {
        "id": "user_leader",
        "name": "박팀장",
        "email": "park@example.com"
      },
      "status": "APPROVED",
      "comment": "승인합니다",
      "step": 1,
      "createdAt": "2025-02-01T14:30:00Z"
    }
  ],
  "createdAt": "2025-02-01T09:15:00Z",
  "updatedAt": "2025-02-01T14:30:00Z"
}
```

### 승인 대기 목록

```
GET /expenses/pending-approvals
```

현재 사용자가 승인해야 할 지출 목록을 조회합니다.

#### 응답 예시

```json
{
  "data": [
    {
      "id": "exp_456def",
      "title": "사무용품 구매",
      "amount": "500000",
      "requesterId": "user_789",
      "requester": {
        "name": "김철수",
        "email": "kim@example.com"
      },
      "status": "PENDING",
      "isUrgent": false,
      "createdAt": "2025-02-01T09:15:00Z"
    }
  ],
  "total": 1
}
```

### 지출 승인

```
POST /expenses/:id/approve
```

지출 요청을 승인합니다. ACCOUNTANT 또는 LEADER 권한 필요.

#### 요청 본문

```json
{
  "comment": "승인합니다"
}
```

#### 응답

```json
{
  "id": "exp_456def",
  "status": "APPROVED",
  "approvals": [ ... ],
  "updatedAt": "2025-02-01T14:30:00Z"
}
```

### 지출 반려

```
POST /expenses/:id/reject
```

지출 요청을 반려합니다.

#### 요청 본문

```json
{
  "comment": "영수증 재제출 필요합니다"
}
```

### 지출 취소

```
POST /expenses/:id/cancel
```

PENDING 상태의 지출 요청을 취소합니다. 요청자 또는 ADMIN만 가능.

### 승인 이력 조회

```
GET /expenses/:id/approval-history
```

특정 지출의 모든 승인 이력을 조회합니다.

#### 응답 예시

```json
{
  "data": [
    {
      "id": "apr_001",
      "approverId": "user_leader",
      "approver": {
        "name": "박팀장",
        "email": "park@example.com"
      },
      "status": "APPROVED",
      "comment": "승인합니다",
      "step": 1,
      "createdAt": "2025-02-01T14:30:00Z"
    },
    {
      "id": "apr_002",
      "approverId": "user_accountant",
      "approver": {
        "name": "이회계",
        "email": "lee@example.com"
      },
      "status": "APPROVED",
      "comment": "최종 승인합니다",
      "step": 2,
      "createdAt": "2025-02-01T15:45:00Z"
    }
  ],
  "total": 2
}
```

### 파일 첨부 - 지출

```
POST /expenses/:id/attachments
```

지출 요청에 파일을 첨부합니다. 요청자 또는 ADMIN만 가능.

#### 요청 형식

```
multipart/form-data
file: <binary file>
```

#### 응답 예시

```json
{
  "id": "att_111",
  "filename": "receipt_123.pdf",
  "originalName": "영수증.pdf",
  "url": "https://storage.example.com/att_111",
  "mimeType": "application/pdf",
  "size": 102400,
  "createdAt": "2025-02-01T09:20:00Z"
}
```

---

## 거래 API

### 거래 목록 조회

```
GET /transactions
```

입출금 거래 목록을 조회합니다.

#### 쿼리 파라미터

| 파라미터 | 타입 | 필수 | 설명 |
|---------|------|------|------|
| type | string? | X | 유형 (INCOME, EXPENSE) |
| paymentMethod | string? | X | 결제 수단 (CASH, CARD, TRANSFER) |
| startDate | string? | X | 시작 날짜 (ISO 8601) |
| endDate | string? | X | 종료 날짜 (ISO 8601) |
| sortBy | string? | X | 정렬 기준 (date, amount) |
| page | number? | X | 페이지 (기본값: 1) |

#### 응답 예시

```json
{
  "data": [
    {
      "id": "txn_001",
      "date": "2025-02-01T10:00:00Z",
      "type": "INCOME",
      "amount": "1000000",
      "description": "회비 수입",
      "paymentMethod": "TRANSFER",
      "balance": "5000000",
      "expenseId": null,
      "createdAt": "2025-02-01T10:05:00Z",
      "updatedAt": "2025-02-01T10:05:00Z"
    },
    {
      "id": "txn_002",
      "date": "2025-02-02T14:30:00Z",
      "type": "EXPENSE",
      "amount": "500000",
      "description": "사무용품 구매",
      "paymentMethod": "CARD",
      "balance": "4500000",
      "expenseId": "exp_456def",
      "createdAt": "2025-02-02T14:35:00Z",
      "updatedAt": "2025-02-02T14:35:00Z"
    }
  ],
  "total": 2,
  "page": 1,
  "totalPages": 1
}
```

### 거래 생성

```
POST /transactions
```

새로운 거래를 기록합니다. ACCOUNTANT 권한 필요.

#### 요청 본문

```json
{
  "date": "2025-02-01T10:00:00Z",
  "type": "INCOME",
  "amount": "1000000",
  "description": "회비 수입",
  "paymentMethod": "TRANSFER"
}
```

#### 응답 예시

```json
{
  "id": "txn_001",
  "date": "2025-02-01T10:00:00Z",
  "type": "INCOME",
  "amount": "1000000",
  "description": "회비 수입",
  "paymentMethod": "TRANSFER",
  "balance": "5000000",
  "expenseId": null,
  "createdAt": "2025-02-01T10:05:00Z",
  "updatedAt": "2025-02-01T10:05:00Z"
}
```

### 거래 요약

```
GET /transactions/summary
```

수입과 지출의 요약 정보를 조회합니다.

#### 쿼리 파라미터

| 파라미터 | 타입 | 필수 | 설명 |
|---------|------|------|------|
| startDate | string? | X | 시작 날짜 |
| endDate | string? | X | 종료 날짜 |

#### 응답 예시

```json
{
  "totalIncome": "5000000",
  "totalExpense": "2500000",
  "balance": "2500000",
  "incomeCount": 5,
  "expenseCount": 10
}
```

### 지출에서 거래 생성

```
POST /transactions/from-expense
```

승인된 지출을 거래로 변환합니다. ACCOUNTANT 권한 필요.

#### 요청 본문

```json
{
  "expenseId": "exp_456def",
  "date": "2025-02-02T14:30:00Z",
  "paymentMethod": "CARD"
}
```

---

## 보고서 API

### 요약 보고서

```
GET /reports/summary
```

전체 재정 현황을 요약합니다.

#### 응답 예시

```json
{
  "totalBalance": "2500000",
  "monthlyIncome": "1000000",
  "monthlyExpense": "500000",
  "budgetUtilization": 45.5,
  "urgentExpenses": 2,
  "pendingApprovals": 3
}
```

### 예산 실행률 보고서

```
GET /reports/budget-execution
```

예산 항목별 실행률을 분석합니다.

#### 쿼리 파라미터

| 파라미터 | 타입 | 필수 | 설명 |
|---------|------|------|------|
| year | number | O | 연도 |
| quarter | number? | X | 분기 |

#### 응답 예시

```json
{
  "data": [
    {
      "categoryId": "cat_001",
      "categoryName": "인건비",
      "budgeted": "5000000",
      "executed": "2500000",
      "remaining": "2500000",
      "utilization": 50,
      "status": "ON_TRACK"
    },
    {
      "categoryId": "cat_002",
      "categoryName": "운영비",
      "budgeted": "1000000",
      "executed": "1200000",
      "remaining": "-200000",
      "utilization": 120,
      "status": "EXCEEDED"
    }
  ],
  "totalBudgeted": "6000000",
  "totalExecuted": "3700000",
  "overallUtilization": 61.67
}
```

### 수입/지출 현황

```
GET /reports/income-expense
```

수입과 지출의 현황을 조회합니다.

#### 쿼리 파라미터

| 파라미터 | 타입 | 필수 | 설명 |
|---------|------|------|------|
| startDate | string? | X | 시작 날짜 |
| endDate | string? | X | 종료 날짜 |

#### 응답 예시

```json
{
  "data": [
    {
      "date": "2025-02-01",
      "income": "1000000",
      "expense": "300000",
      "balance": "700000"
    }
  ],
  "totalIncome": "5000000",
  "totalExpense": "2500000",
  "totalBalance": "2500000"
}
```

### 카테고리별 분석

```
GET /reports/category
```

예산 항목별 지출을 분석합니다.

#### 응답 예시

```json
{
  "data": [
    {
      "categoryId": "cat_001",
      "categoryName": "인건비",
      "amount": "2500000",
      "percentage": 67.57,
      "expenseCount": 3
    },
    {
      "categoryId": "cat_002",
      "categoryName": "운영비",
      "amount": "1200000",
      "percentage": 32.43,
      "expenseCount": 7
    }
  ],
  "total": "3700000"
}
```

### 결제 수단별 분석

```
GET /reports/payment-method
```

결제 수단별 거래를 분석합니다.

#### 응답 예시

```json
{
  "data": [
    {
      "paymentMethod": "CARD",
      "amount": "1500000",
      "percentage": 40.54,
      "count": 12
    },
    {
      "paymentMethod": "TRANSFER",
      "amount": "1300000",
      "percentage": 35.14,
      "count": 5
    },
    {
      "paymentMethod": "CASH",
      "amount": "900000",
      "percentage": 24.32,
      "count": 8
    }
  ],
  "total": "3700000"
}
```

### 보고서 내보내기

```
POST /reports/export
```

보고서를 CSV 또는 Excel 형식으로 내보냅니다.

#### 요청 본문

```json
{
  "reportType": "budget-execution",
  "format": "excel",
  "year": 2025,
  "quarter": 1
}
```

#### 응답

```
Content-Type: application/vnd.openxmlformats-officedocument.spreadsheetml.sheet
Content-Disposition: attachment; filename="budget-report-2025-Q1.xlsx"
<binary file data>
```

---

## 사용자 API

### 사용자 목록 조회

```
GET /users
```

사용자 목록을 조회합니다. ADMIN 권한 필요.

#### 응답 예시

```json
{
  "data": [
    {
      "id": "user_001",
      "email": "admin@example.com",
      "name": "관리자",
      "role": "ADMIN",
      "teamId": null,
      "createdAt": "2025-01-01T00:00:00Z",
      "updatedAt": "2025-01-01T00:00:00Z"
    }
  ],
  "total": 1
}
```

### 사용자 생성

```
POST /users
```

새로운 사용자를 생성합니다. ADMIN 권한 필요.

#### 요청 본문

```json
{
  "email": "newuser@example.com",
  "name": "새 사용자",
  "password": "securePassword123!",
  "role": "MEMBER",
  "teamId": null
}
```

### 현재 사용자 정보

```
GET /auth/session
```

현재 로그인한 사용자의 세션 정보를 조회합니다.

#### 응답 예시

```json
{
  "user": {
    "id": "user_789",
    "email": "kim@example.com",
    "name": "김철수",
    "role": "MEMBER",
    "teamId": "team_001"
  },
  "expires": "2025-02-07T10:00:00Z"
}
```

---

## 파일 API

### 파일 업로드

```
POST /attachments
```

일반 파일을 업로드합니다.

#### 요청 형식

```
multipart/form-data
file: <binary file>
expenseId: <optional expense ID>
transactionId: <optional transaction ID>
```

#### 응답 예시

```json
{
  "id": "att_111",
  "filename": "att_111_receipt.pdf",
  "originalName": "영수증.pdf",
  "url": "https://storage.example.com/att_111_receipt.pdf",
  "mimeType": "application/pdf",
  "size": 102400,
  "createdAt": "2025-02-01T09:20:00Z"
}
```

### 파일 삭제

```
DELETE /attachments/:id
```

파일을 삭제합니다. 업로드자 또는 ADMIN만 가능.

---

## 대시보드 API

### 대시보드 데이터

```
GET /dashboard
```

대시보드에 필요한 모든 데이터를 한 번에 조회합니다.

#### 응답 예시

```json
{
  "summary": {
    "balance": "2500000",
    "monthlyIncome": "1000000",
    "monthlyExpense": "500000"
  },
  "recentTransactions": [
    {
      "id": "txn_001",
      "date": "2025-02-01T10:00:00Z",
      "type": "INCOME",
      "amount": "1000000",
      "description": "회비 수입"
    }
  ],
  "pendingApprovals": [
    {
      "id": "exp_456def",
      "title": "사무용품 구매",
      "amount": "500000",
      "createdAt": "2025-02-01T09:15:00Z"
    }
  ],
  "budgetStatus": [
    {
      "categoryName": "인건비",
      "utilization": 50
    }
  ]
}
```

---

## 사용 예제

### JavaScript/TypeScript

```typescript
// 예산 목록 조회
const response = await fetch('/api/budgets?year=2025&quarter=1', {
  method: 'GET',
  credentials: 'include'
});

const budgets = await response.json();
console.log(budgets);

// 지출 요청 생성
const createResponse = await fetch('/api/expenses', {
  method: 'POST',
  credentials: 'include',
  headers: {
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    title: '사무용품 구매',
    description: '모니터, 키보드 구매',
    amount: '500000',
    categoryId: 'cat_002',
    isUrgent: false
  })
});

const newExpense = await createResponse.json();
console.log(newExpense);
```

### cURL

```bash
# 예산 목록 조회
curl -X GET 'http://localhost:3000/api/budgets?year=2025&quarter=1' \
  -H 'Cookie: next-auth.session-token=<token>'

# 지출 요청 생성
curl -X POST 'http://localhost:3000/api/expenses' \
  -H 'Cookie: next-auth.session-token=<token>' \
  -H 'Content-Type: application/json' \
  -d '{
    "title": "사무용품 구매",
    "description": "모니터, 키보드 구매",
    "amount": "500000",
    "categoryId": "cat_002",
    "isUrgent": false
  }'
```

---

## 레이트 제한

프로덕션 환경에서는 다음과 같은 레이트 제한이 적용됩니다:

| 엔드포인트 | 제한 |
|----------|------|
| GET | 분당 100 요청 |
| POST | 분당 30 요청 |
| PUT | 분당 30 요청 |
| DELETE | 분당 10 요청 |

---

## 버전 관리

현재 API 버전: **v1**

API 변경 사항은 이 문서에서 업데이트됩니다. 주요 변경 사항은 [CHANGELOG.md](../CHANGELOG.md)를 참고하세요.

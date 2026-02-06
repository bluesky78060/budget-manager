# Budget Manager - API Endpoints Quick Reference

## 보고서 API (Reports)

### 1. 예산 실행 보고서 (Budget Execution Report)

예산 대비 실제 지출 비교 분석

```
GET /api/reports/budget-execution
```

**Query Parameters:**
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| year | number | ✓ | 연도 (2000-2100) |
| quarter | number | | 분기 (1-4), 생략 시 연간 보고서 |

**Example:**
```bash
# 2024년 1분기 보고서
GET /api/reports/budget-execution?year=2024&quarter=1

# 2024년 연간 보고서
GET /api/reports/budget-execution?year=2024
```

**Response:**
```json
{
  "success": true,
  "data": {
    "year": 2024,
    "quarter": 1,
    "categories": [
      {
        "categoryId": "cat_123",
        "categoryName": "인건비",
        "budgetAmount": "10000000",
        "executedAmount": "7500000",
        "executionRate": 75.00,
        "remaining": "2500000",
        "isOverBudget": false
      }
    ],
    "totalBudget": "50000000",
    "totalExecuted": "37500000",
    "overallRate": 75.00
  }
}
```

---

### 2. 수입/지출 보고서 (Income/Expense Report)

기간별 수입과 지출 현황 분석

```
GET /api/reports/income-expense
```

**Query Parameters:**
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| startDate | string | ✓ | 시작일 (YYYY-MM-DD) |
| endDate | string | ✓ | 종료일 (YYYY-MM-DD) |

**Example:**
```bash
# 2024년 1월 수입/지출 보고서
GET /api/reports/income-expense?startDate=2024-01-01&endDate=2024-01-31
```

**Response:**
```json
{
  "success": true,
  "data": {
    "totalIncome": "15000000",
    "totalExpense": "12000000",
    "netAmount": "3000000",
    "byMonth": [
      {
        "month": "2024-01",
        "income": "15000000",
        "expense": "12000000",
        "net": "3000000"
      }
    ],
    "byPaymentMethod": [
      {
        "method": "CARD",
        "income": "10000000",
        "expense": "8000000",
        "total": "2000000"
      },
      {
        "method": "TRANSFER",
        "income": "5000000",
        "expense": "4000000",
        "total": "1000000"
      }
    ],
    "transactionCount": {
      "income": 25,
      "expense": 150,
      "total": 175
    }
  }
}
```

---

### 3. 카테고리별 보고서 (Category Report)

카테고리별 지출/수입 분석

```
GET /api/reports/by-category
```

**Query Parameters:**
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| startDate | string | ✓ | 시작일 (YYYY-MM-DD) |
| endDate | string | ✓ | 종료일 (YYYY-MM-DD) |
| type | string | ✓ | 거래 유형 (INCOME 또는 EXPENSE) |

**Example:**
```bash
# 2024년 1분기 지출 카테고리 분석
GET /api/reports/by-category?startDate=2024-01-01&endDate=2024-03-31&type=EXPENSE
```

**Response:**
```json
{
  "success": true,
  "data": {
    "type": "EXPENSE",
    "categories": [
      {
        "categoryId": "cat_123",
        "categoryName": "인건비",
        "categoryCode": "LABOR",
        "totalAmount": "30000000",
        "percentage": 60.00,
        "transactionCount": 36,
        "averageAmount": "833333.33"
      },
      {
        "categoryId": "cat_124",
        "categoryName": "운영비",
        "categoryCode": "OPERATION",
        "totalAmount": "20000000",
        "percentage": 40.00,
        "transactionCount": 80,
        "averageAmount": "250000.00"
      }
    ],
    "totalAmount": "50000000",
    "categoryCount": 2
  }
}
```

---

### 4. 종합 요약 보고서 (Summary Report)

대시보드용 종합 분석 (예산 집행, 현금 흐름, 트렌드)

```
GET /api/reports/summary
```

**Query Parameters:**
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| period | string | ✓ | 기간 유형 (month, quarter, year) |
| year | number | ✓ | 연도 |
| month | number | conditional | 월 (1-12), period=month일 때 필수 |
| quarter | number | conditional | 분기 (1-4), period=quarter일 때 필수 |

**Examples:**
```bash
# 2024년 1월 종합 보고서
GET /api/reports/summary?period=month&year=2024&month=1

# 2024년 1분기 종합 보고서
GET /api/reports/summary?period=quarter&year=2024&quarter=1

# 2024년 연간 종합 보고서
GET /api/reports/summary?period=year&year=2024
```

**Response:**
```json
{
  "success": true,
  "data": {
    "budgetExecution": {
      "totalBudget": "200000000",
      "totalExecuted": "150000000",
      "executionRate": 75.00,
      "categoriesOverBudget": 2
    },
    "cashFlow": {
      "income": "180000000",
      "expense": "150000000",
      "net": "30000000"
    },
    "topCategories": {
      "expenses": [
        {
          "categoryName": "인건비",
          "amount": "90000000",
          "percentage": 60.00
        },
        {
          "categoryName": "운영비",
          "amount": "40000000",
          "percentage": 26.67
        }
      ]
    },
    "trends": {
      "monthlyExpenses": [
        { "month": "2024-01", "amount": "50000000" },
        { "month": "2024-02", "amount": "52000000" },
        { "month": "2024-03", "amount": "48000000" }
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

---

### 5. 보고서 내보내기 (Export Report)

보고서 데이터를 JSON 또는 CSV 형식으로 내보내기

```
GET /api/reports/export
```

**Query Parameters:**
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| type | string | ✓ | 보고서 유형 (budget-execution, income-expense, by-category, summary) |
| format | string | ✓ | 파일 형식 (json, csv) |
| ... | ... | | 해당 보고서 유형의 추가 파라미터 |

**Examples:**
```bash
# 예산 실행 보고서 CSV 내보내기
GET /api/reports/export?type=budget-execution&format=csv&year=2024&quarter=1

# 수입/지출 보고서 JSON 내보내기
GET /api/reports/export?type=income-expense&format=json&startDate=2024-01-01&endDate=2024-03-31

# 카테고리별 보고서 CSV 내보내기
GET /api/reports/export?type=by-category&format=csv&startDate=2024-01-01&endDate=2024-03-31&categoryType=EXPENSE
```

**Response:**
- JSON: application/json 파일 다운로드
- CSV: text/csv 파일 다운로드 (UTF-8 BOM, Excel 호환)

---

## 권한 요구사항

### 보고서 조회 (REPORT_VIEW)
**허용 역할:** ADMIN, ACCOUNTANT, LEADER, MEMBER, VIEWER

모든 사용자가 보고서를 조회할 수 있습니다.

### 보고서 내보내기 (REPORT_EXPORT)
**허용 역할:** ADMIN, ACCOUNTANT, LEADER

관리자, 회계 담당자, 팀장만 보고서를 내보낼 수 있습니다.

---

## 에러 응답

모든 API는 다음과 같은 에러 코드를 반환할 수 있습니다:

### 401 Unauthorized
```json
{
  "error": "인증이 필요합니다"
}
```

### 403 Forbidden
```json
{
  "error": "권한이 없습니다"
}
```

### 400 Bad Request
```json
{
  "error": "year 파라미터가 필요합니다"
}
```
```json
{
  "error": "유효하지 않은 날짜 형식입니다 (YYYY-MM-DD)"
}
```
```json
{
  "error": "시작일은 종료일보다 이전이어야 합니다"
}
```

### 500 Internal Server Error
```json
{
  "error": "보고서 생성 중 오류가 발생했습니다"
}
```

---

## 테스트 예제 (cURL)

### 인증 포함 요청 예제

```bash
# 환경 변수 설정
export API_URL="http://localhost:3000"
export AUTH_TOKEN="your_jwt_token_here"

# 1. 예산 실행 보고서 조회
curl -X GET "${API_URL}/api/reports/budget-execution?year=2024&quarter=1" \
  -H "Authorization: Bearer ${AUTH_TOKEN}" \
  -H "Content-Type: application/json"

# 2. 수입/지출 보고서 조회
curl -X GET "${API_URL}/api/reports/income-expense?startDate=2024-01-01&endDate=2024-03-31" \
  -H "Authorization: Bearer ${AUTH_TOKEN}" \
  -H "Content-Type: application/json"

# 3. 카테고리별 지출 분석
curl -X GET "${API_URL}/api/reports/by-category?startDate=2024-01-01&endDate=2024-03-31&type=EXPENSE" \
  -H "Authorization: Bearer ${AUTH_TOKEN}" \
  -H "Content-Type: application/json"

# 4. 월별 종합 보고서
curl -X GET "${API_URL}/api/reports/summary?period=month&year=2024&month=1" \
  -H "Authorization: Bearer ${AUTH_TOKEN}" \
  -H "Content-Type: application/json"

# 5. CSV 파일 내보내기
curl -X GET "${API_URL}/api/reports/export?type=budget-execution&format=csv&year=2024&quarter=1" \
  -H "Authorization: Bearer ${AUTH_TOKEN}" \
  --output budget-report.csv
```

---

## 데이터 계산 로직

### 예산 실행률
```
실행률 = (집행액 / 예산액) × 100

- 예산액: Budget 테이블의 amount (status = APPROVED)
- 집행액: Expense 테이블의 amount 합계 (status = PAID)
- 카테고리별로 그룹화하여 계산
```

### 수입/지출
```
- Transaction 테이블에서 type (INCOME/EXPENSE)별로 집계
- 월별 그룹화: date 필드의 YYYY-MM 형식
- 결제 수단별: paymentMethod (CASH/CARD/TRANSFER)
```

### 카테고리 비율
```
비율 = (카테고리 금액 / 총 금액) × 100

평균 금액 = 카테고리 금액 / 거래 건수
```

---

## 성능 고려사항

### 1. 인덱스 활용
- `Transaction.date` 필드에 인덱스 설정
- 날짜 범위 쿼리 최적화

### 2. 집계 최적화
- 데이터베이스 레벨 집계 (Prisma aggregate, groupBy)
- 애플리케이션 메모리 사용량 최소화

### 3. 병렬 처리
- 독립적인 쿼리는 Promise.all()로 병렬 실행
- 응답 시간 단축

### 4. 캐싱 (향후 개선)
- 자주 조회되는 보고서 캐싱
- Redis 또는 메모리 캐시 활용

---

## 주의사항

1. **날짜 형식**: 모든 날짜는 `YYYY-MM-DD` 형식 (ISO 8601)
2. **금액 형식**: 문자열로 반환 (Decimal 정밀도 유지)
3. **백분율**: 소수점 2자리까지 반올림
4. **CSV UTF-8**: BOM 포함하여 Excel 한글 지원
5. **권한 확인**: 모든 API는 세션 인증 필요

---

## 구현 파일 위치

```
src/
├── app/api/reports/
│   ├── budget-execution/route.ts
│   ├── income-expense/route.ts
│   ├── by-category/route.ts
│   ├── summary/route.ts
│   └── export/route.ts
├── lib/
│   ├── report-generator.ts
│   └── permissions.ts
└── components/report/
    └── CategoryPieChart.tsx (fixed)
```

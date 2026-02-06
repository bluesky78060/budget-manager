# 보고서 생성 API 구현 완료

## 구현된 파일 목록

### 1. 보고서 생성 유틸리티
**파일**: `/src/lib/report-generator.ts`

주요 함수:
- `generateBudgetExecutionReport(year, quarter?)` - 예산 대비 실행률 보고서
- `generateIncomeExpenseReport(period)` - 수입/지출 현황 보고서
- `generateCategoryReport(period, type)` - 카테고리별 분석 보고서
- `generateSummaryReport(period, year, quarter?)` - 종합 요약 보고서

### 2. API 엔드포인트

#### 2.1 예산 실행 보고서
**파일**: `/src/app/api/reports/budget-execution/route.ts`
- **Method**: GET
- **URL**: `/api/reports/budget-execution`
- **Query Parameters**:
  - `year` (required): 연도 (2000-2100)
  - `quarter` (optional): 분기 (1-4)
- **Response**:
  ```json
  {
    "success": true,
    "data": {
      "period": { "startDate": "...", "endDate": "..." },
      "year": 2024,
      "quarter": 1,
      "categories": [
        {
          "categoryId": "...",
          "categoryName": "...",
          "categoryCode": "...",
          "budgetAmount": "1000000",
          "executedAmount": "750000",
          "executionRate": 75.00,
          "remaining": "250000",
          "isOverBudget": false
        }
      ],
      "totalBudget": "5000000",
      "totalExecuted": "3750000",
      "overallRate": 75.00,
      "totalRemaining": "1250000"
    }
  }
  ```

#### 2.2 수입/지출 보고서
**파일**: `/src/app/api/reports/income-expense/route.ts`
- **Method**: GET
- **URL**: `/api/reports/income-expense`
- **Query Parameters**:
  - `startDate` (required): 시작일 (YYYY-MM-DD)
  - `endDate` (required): 종료일 (YYYY-MM-DD)
- **Response**:
  ```json
  {
    "success": true,
    "data": {
      "period": { "startDate": "...", "endDate": "..." },
      "totalIncome": "10000000",
      "totalExpense": "7500000",
      "netAmount": "2500000",
      "byMonth": [
        {
          "month": "2024-01",
          "income": "3000000",
          "expense": "2500000",
          "net": "500000"
        }
      ],
      "byPaymentMethod": [
        {
          "method": "CARD",
          "income": "5000000",
          "expense": "4000000",
          "total": "1000000"
        }
      ],
      "transactionCount": {
        "income": 10,
        "expense": 45,
        "total": 55
      }
    }
  }
  ```

#### 2.3 카테고리별 보고서
**파일**: `/src/app/api/reports/by-category/route.ts`
- **Method**: GET
- **URL**: `/api/reports/by-category`
- **Query Parameters**:
  - `startDate` (required): 시작일 (YYYY-MM-DD)
  - `endDate` (required): 종료일 (YYYY-MM-DD)
  - `type` (required): 거래 유형 (INCOME | EXPENSE)
- **Response**:
  ```json
  {
    "success": true,
    "data": {
      "period": { "startDate": "...", "endDate": "..." },
      "type": "EXPENSE",
      "categories": [
        {
          "categoryId": "...",
          "categoryName": "인건비",
          "categoryCode": "LABOR",
          "totalAmount": "5000000",
          "percentage": 66.67,
          "transactionCount": 12,
          "averageAmount": "416666.67"
        }
      ],
      "totalAmount": "7500000",
      "categoryCount": 5
    }
  }
  ```

#### 2.4 종합 요약 보고서
**파일**: `/src/app/api/reports/summary/route.ts`
- **Method**: GET
- **URL**: `/api/reports/summary`
- **Query Parameters**:
  - `period` (required): 기간 유형 (month | quarter | year)
  - `year` (required): 연도
  - `month` (conditional): 월 (period=month일 때 필수)
  - `quarter` (conditional): 분기 (period=quarter일 때 필수)
- **Response**:
  ```json
  {
    "success": true,
    "data": {
      "period": { "startDate": "...", "endDate": "..." },
      "budgetExecution": {
        "totalBudget": "10000000",
        "totalExecuted": "7500000",
        "executionRate": 75.00,
        "categoriesOverBudget": 2
      },
      "cashFlow": {
        "income": "15000000",
        "expense": "7500000",
        "net": "7500000"
      },
      "topCategories": {
        "expenses": [
          {
            "categoryName": "인건비",
            "amount": "5000000",
            "percentage": 66.67
          }
        ],
        "income": []
      },
      "trends": {
        "monthlyExpenses": [
          {
            "month": "2024-01",
            "amount": "2500000"
          }
        ]
      }
    },
    "meta": {
      "periodType": "month",
      "year": 2024,
      "month": 1
    }
  }
  ```

#### 2.5 보고서 내보내기
**파일**: `/src/app/api/reports/export/route.ts`
- **Method**: GET
- **URL**: `/api/reports/export`
- **Query Parameters**:
  - `type` (required): 보고서 유형 (budget-execution | income-expense | by-category | summary)
  - `format` (required): 파일 형식 (json | csv)
  - 추가 파라미터는 보고서 유형에 따라 동일
- **Response**: 파일 다운로드
  - JSON: `Content-Type: application/json`
  - CSV: `Content-Type: text/csv; charset=utf-8` (UTF-8 BOM 포함, Excel 호환)

## 권한 관리

모든 보고서 API는 다음 권한을 요구합니다:

- **조회 권한** (`REPORT_VIEW`):
  - ADMIN, ACCOUNTANT, LEADER, MEMBER, VIEWER

- **내보내기 권한** (`REPORT_EXPORT`):
  - ADMIN, ACCOUNTANT, LEADER

권한 확인은 `/src/lib/permissions.ts`의 `hasPermission()` 함수를 사용합니다.

## 주요 기능

### 1. 효율적인 데이터 집계
- Prisma의 `aggregate()`, `groupBy()` 함수 활용
- 데이터베이스 레벨에서 집계 처리
- N+1 쿼리 문제 방지

### 2. 날짜 범위 검증
- 시작일 < 종료일 검증
- 미래 날짜 방지
- 유효한 날짜 형식 검증

### 3. 정확한 금액 계산
- Prisma Decimal 타입 사용
- 부동소수점 오류 방지
- 백분율 계산 시 소수점 2자리 반올림

### 4. CSV 내보내기
- UTF-8 BOM 포함 (Excel 한글 지원)
- 카테고리별 헤더와 요약 행 포함
- 다중 섹션 지원 (종합 보고서)

## 데이터 계산 로직

### 예산 실행률
```
실행률 = (실제 지출액 / 예산액) × 100
- 실제 지출액: status = 'PAID'인 Expense의 합계
- 예산액: Budget 테이블의 amount
- 카테고리별로 집계
```

### 수입/지출 현황
```
- Transaction 테이블에서 type별로 집계
- 월별 그룹화: date 필드의 YYYY-MM
- 결제 수단별 그룹화: paymentMethod
```

### 카테고리별 분석
```
EXPENSE:
  - Expense 테이블에서 categoryId로 그룹화
  - status = 'PAID'만 포함
  - 비율 = (카테고리 금액 / 총 금액) × 100

INCOME:
  - Transaction 테이블에서 type = 'INCOME'
  - 현재는 카테고리 세분화 없음 (향후 확장 가능)
```

## 테스트 예제

### 1. 예산 실행 보고서 조회 (2024년 1분기)
```bash
curl -X GET "http://localhost:3000/api/reports/budget-execution?year=2024&quarter=1" \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### 2. 수입/지출 보고서 조회 (2024년 1월)
```bash
curl -X GET "http://localhost:3000/api/reports/income-expense?startDate=2024-01-01&endDate=2024-01-31" \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### 3. 카테고리별 지출 보고서 조회
```bash
curl -X GET "http://localhost:3000/api/reports/by-category?startDate=2024-01-01&endDate=2024-03-31&type=EXPENSE" \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### 4. 월별 종합 보고서 조회
```bash
curl -X GET "http://localhost:3000/api/reports/summary?period=month&year=2024&month=1" \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### 5. CSV 내보내기
```bash
curl -X GET "http://localhost:3000/api/reports/export?type=budget-execution&format=csv&year=2024&quarter=1" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  --output report.csv
```

## 에러 처리

모든 API 엔드포인트는 다음과 같은 에러를 반환할 수 있습니다:

- **401 Unauthorized**: 인증되지 않은 요청
- **403 Forbidden**: 권한 부족
- **400 Bad Request**: 잘못된 파라미터
  - 필수 파라미터 누락
  - 유효하지 않은 날짜 형식
  - 유효하지 않은 범위 (연도, 분기, 월 등)
- **500 Internal Server Error**: 서버 오류

에러 응답 형식:
```json
{
  "error": "에러 메시지"
}
```

## 성능 최적화

1. **데이터베이스 인덱스**:
   - `Transaction.date` 필드에 인덱스 설정 (schema.prisma)
   - 날짜 범위 쿼리 성능 향상

2. **병렬 처리**:
   - `Promise.all()` 사용하여 독립적인 쿼리 병렬 실행
   - 예: 수입/지출 집계를 동시에 처리

3. **집계 함수 활용**:
   - 애플리케이션 레벨 집계 대신 데이터베이스 레벨 집계
   - 메모리 사용량 감소

## 향후 개선 가능 사항

1. **캐싱**: Redis를 활용한 보고서 캐싱
2. **페이지네이션**: 대용량 데이터셋 처리
3. **수입 카테고리**: 수입도 카테고리별 분류
4. **차트 데이터**: 프론트엔드용 차트 전용 API
5. **스케줄링**: 정기 보고서 자동 생성 및 이메일 전송

## 빌드 상태

✅ TypeScript 컴파일 성공
✅ 모든 API 라우트 생성 완료
✅ 보고서 생성 유틸리티 정상 작동
✅ 권한 검증 로직 적용
✅ 에러 처리 구현

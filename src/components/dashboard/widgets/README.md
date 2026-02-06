# Dashboard Widgets

재사용 가능한 대시보드 위젯 컴포넌트 모음입니다. 모든 위젯은 shadcn/ui와 Recharts를 기반으로 제작되었으며, 다크 모드를 완벽하게 지원합니다.

## 설계 원칙

- **Editorial Refinement**: 깔끔하고 명확한 레이아웃
- **Vibrant Colors**: 상태별 의미있는 색상 구분
- **Smooth Animations**: 자연스러운 transition과 animation
- **Responsive**: 모바일부터 데스크톱까지 대응
- **Accessible**: 스크린리더와 키보드 네비게이션 지원

## 위젯 목록

### 1. BudgetGauge

반원형 게이지로 예산 사용률을 표시합니다.

```tsx
import { BudgetGauge } from "@/components/dashboard/widgets"

<BudgetGauge
  title="1분기 운영비"
  budgetAmount={30000000}
  spentAmount={27000000}
  size="md" // "sm" | "md" | "lg"
  loading={false}
/>
```

**특징:**
- 사용률에 따라 색상 자동 변경 (0-70% 초록, 70-90% 노랑, 90%+ 빨강)
- 3가지 크기 옵션
- 사용금액, 총 예산, 잔액 표시

---

### 2. MonthlyTrend

최근 6개월 수입/지출 추이를 라인 차트로 표시합니다.

```tsx
import { MonthlyTrend } from "@/components/dashboard/widgets"

const data = [
  { month: "9월", income: 5000000, expense: 3500000 },
  { month: "10월", income: 5500000, expense: 4200000 },
  // ...
]

<MonthlyTrend data={data} loading={false} />
```

**특징:**
- 그라디언트 라인 차트
- 호버 시 상세 정보 툴팁
- 전월 대비 증감률 표시
- 범례 포함

---

### 3. CategoryBreakdown

카테고리별 지출 내역을 수평 막대 그래프로 표시합니다.

```tsx
import { CategoryBreakdown } from "@/components/dashboard/widgets"

const data = [
  { name: "인건비", amount: 2500000, color: "#3b82f6" },
  { name: "운영비", amount: 1800000, color: "#10b981" },
  // ...
]

<CategoryBreakdown data={data} loading={false} />
```

**특징:**
- 상위 5개 카테고리 자동 필터링
- 퍼센트와 금액 동시 표시
- 커스텀 색상 지정 가능
- 순위 표시

---

### 4. ExpenseByStatus

상태별 지출 현황을 도넛 차트로 표시합니다.

```tsx
import { ExpenseByStatus } from "@/components/dashboard/widgets"

const data = [
  { status: "PENDING", count: 3, amount: 4100000 },
  { status: "APPROVED", count: 12, amount: 15000000 },
  { status: "REJECTED", count: 2, amount: 5500000 },
  { status: "PAID", count: 8, amount: 12000000 },
]

<ExpenseByStatus data={data} loading={false} />
```

**특징:**
- PENDING, APPROVED, REJECTED, PAID 4가지 상태
- 그라디언트 도넛 차트
- 건수와 금액 동시 표시
- 전체 합계 포함

---

### 5. AlertBanner

예산 초과, 승인 대기 등의 알림을 표시합니다.

```tsx
import { AlertBanner, type Alert } from "@/components/dashboard/widgets"

const alerts: Alert[] = [
  {
    id: "1",
    type: "error", // "error" | "warning" | "info"
    title: "예산 초과 경고",
    message: "운영비 예산이 90%를 초과했습니다.",
    action: {
      label: "상세 보기",
      onClick: () => console.log("View details"),
    },
  },
]

<AlertBanner
  alerts={alerts}
  onDismiss={(id) => console.log("Dismissed:", id)}
/>
```

**특징:**
- 3가지 알림 타입 (error, warning, info)
- 닫기 버튼 지원
- 액션 버튼 옵션
- 애니메이션 효과

---

### 6. ActivityFeed

최근 활동 내역을 타임라인으로 표시합니다.

```tsx
import { ActivityFeed } from "@/components/dashboard/widgets"

const activities = [
  {
    id: "1",
    type: "expense_approved",
    userId: "admin1",
    userName: "박관리자",
    userAvatar: "/avatars/admin1.jpg", // optional
    title: "출장비 정산 승인",
    description: "부산 고객사 미팅 출장비", // optional
    amount: 450000, // optional
    timestamp: new Date(),
  },
]

<ActivityFeed
  activities={activities}
  maxItems={10}
  loading={false}
/>
```

**지원하는 활동 타입:**
- `expense_created`: 지출 요청
- `expense_approved`: 승인
- `expense_rejected`: 반려
- `expense_paid`: 지급 완료
- `budget_created`: 예산 생성
- `budget_approved`: 예산 승인

**특징:**
- 사용자 아바타 표시
- 타임스탬프 (상대 시간)
- 금액 표시 (옵션)
- 스크롤 가능

---

### 7. BalanceCard

현재 잔액과 월별 수입/지출을 표시합니다.

```tsx
import { BalanceCard } from "@/components/dashboard/widgets"

<BalanceCard
  balance={45000000}
  monthlyIncome={6500000}
  monthlyExpense={5200000}
  previousMonthBalance={43700000} // optional
  loading={false}
/>
```

**특징:**
- 큰 숫자로 잔액 강조
- 전월 대비 증감률 표시
- 그라디언트 배경으로 수입/지출 구분
- 순변동 계산

---

### 8. ApprovalQueue

승인 대기 중인 항목을 표시합니다.

```tsx
import { ApprovalQueue, type PendingApproval } from "@/components/dashboard/widgets"

const approvals: PendingApproval[] = [
  {
    id: "1",
    title: "노트북 구매",
    requester: "김철수",
    amount: 3500000,
    category: "장비 구매",
    isUrgent: true,
    createdAt: new Date(),
  },
]

<ApprovalQueue
  approvals={approvals}
  onApprove={(id) => console.log("Approve:", id)}
  onViewAll={() => console.log("View all")}
  maxItems={5}
  sortBy="urgent" // "amount" | "urgent" | "date"
  loading={false}
/>
```

**특징:**
- 3가지 정렬 방식
- 긴급 표시 (빨간 점 애니메이션)
- 빠른 승인 버튼
- 전체 보기 버튼

---

## 공통 Props

모든 위젯은 다음 공통 props를 지원합니다:

- `loading?: boolean` - 로딩 상태 (스켈레톤 표시)
- `className?: string` - 커스텀 CSS 클래스

## 사용 예시

전체 대시보드 구성 예시는 `DashboardExample.tsx`를 참고하세요.

```tsx
import { DashboardExample } from "@/components/dashboard/DashboardExample"

export default function DashboardPage() {
  return <DashboardExample />
}
```

## 스타일 커스터마이징

모든 위젯은 Tailwind CSS와 CSS 변수를 사용합니다. 다크 모드와 테마 색상을 자동으로 지원합니다.

### 커스텀 색상

```tsx
// CategoryBreakdown에 브랜드 색상 적용
<CategoryBreakdown
  data={[
    { name: "Category", amount: 1000000, color: "#FF6B6B" },
  ]}
/>
```

### 크기 조정

```tsx
// BudgetGauge 크기 변경
<BudgetGauge size="lg" {...props} />

// Grid 레이아웃으로 크기 조정
<div className="md:col-span-2">
  <BalanceCard {...props} />
</div>
```

## 의존성

- React 19+
- Next.js 14+
- Recharts 3+
- shadcn/ui components
- date-fns
- lucide-react

## 개발 가이드

### 새 위젯 추가

1. `src/components/dashboard/widgets/` 에 파일 생성
2. Props 인터페이스 정의
3. 로딩 상태 처리
4. 빈 상태 처리
5. `index.ts`에 export 추가

### 테스트

각 위젯은 다음 시나리오를 테스트해야 합니다:

- 정상 데이터 렌더링
- 로딩 상태
- 빈 데이터 상태
- 다크 모드
- 반응형 레이아웃

## 라이센스

프로젝트 라이센스를 따릅니다.

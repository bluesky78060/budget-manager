# Design System

## Aesthetic Direction: Editorial Refinement

대시보드 위젯은 **정제된 에디토리얼 스타일**을 채택했습니다. 명확한 정보 전달과 시각적 아름다움의 균형을 추구합니다.

## Core Design Principles

### 1. Typography Hierarchy

- **Display Numbers**: 매우 큰 폰트 (text-5xl)로 주요 수치 강조
- **Section Titles**: 절제된 폰트 크기 (text-base)로 깔끔한 헤더
- **Body Text**: 가독성 높은 크기와 행간
- **Tabular Numerals**: 숫자는 항상 `tabular-nums` 클래스 사용

```tsx
// 예시: BalanceCard
<h2 className="text-5xl font-bold tabular-nums tracking-tight">
  {balance.toLocaleString()}
</h2>
```

### 2. Color Strategy

#### Semantic Colors

| 용도 | 색상 | 의미 |
|------|------|------|
| 수입/긍정 | Emerald → Teal Gradient | 성장, 안정 |
| 지출/부정 | Rose → Pink Gradient | 주의, 경고 |
| 대기 | Amber | 보류, 진행중 |
| 승인 | Emerald | 완료, 성공 |
| 반려 | Red | 거부, 오류 |
| 정보 | Blue | 중립, 안내 |

#### Gradient Usage

모든 차트와 시각 요소는 미묘한 그라디언트를 사용합니다:

```tsx
// Line chart gradient
<linearGradient id="incomeGradient" x1="0" y1="0" x2="0" y2="1">
  <stop offset="0%" stopColor="#10b981" stopOpacity={0.8} />
  <stop offset="100%" stopColor="#06b6d4" stopOpacity={0.8} />
</linearGradient>
```

### 3. Spatial Composition

#### Card Layout

- **Generous Padding**: p-6 기본, 내부 컨텐츠는 px-6 사용
- **Consistent Gaps**: space-y-4, space-y-6 for vertical rhythm
- **Rounded Corners**: rounded-xl for modern feel
- **Subtle Shadows**: shadow-sm 기본, hover:shadow-lg for interaction

#### Grid System

```tsx
// Responsive grid
<div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
  <Widget className="md:col-span-2" /> // Span multiple columns
  <Widget />
</div>
```

### 4. Motion & Interaction

#### Transitions

모든 인터랙티브 요소는 부드러운 transition 적용:

```tsx
className="transition-all duration-300 hover:shadow-lg"
```

#### Animations

- **Fade In**: `animate-in fade-in` for new elements
- **Slide In**: `slide-in-from-bottom-2` for lists
- **Pulse**: Urgent indicators (빨간 점 깨빗거림)
- **Chart Animations**: `transition-all duration-1000 ease-out`

```tsx
// Staggered animation
style={{ animationDelay: `${index * 50}ms` }}
```

### 5. Visual Hierarchy

#### Information Density

각 위젯은 3단계 정보 계층 구조:

1. **Primary**: 가장 중요한 수치 (큰 폰트, 굵은 글씨)
2. **Secondary**: 보조 정보 (중간 폰트, 색상 구분)
3. **Tertiary**: 메타 정보 (작은 폰트, muted-foreground)

```tsx
// BalanceCard 예시
<h2>45,000,000원</h2>           // Primary
<div>이번 달 수입: +6,500,000</div>  // Secondary
<span>vs 전월</span>                // Tertiary
```

## Component-Specific Design

### BudgetGauge

- **Shape**: 반원형 (180도 아크)
- **Colors**: 3단계 (초록 → 노랑 → 빨강)
- **Center Focus**: 큰 퍼센트 숫자로 시선 집중
- **Details**: 하단에 금액 상세 정보

### MonthlyTrend

- **Chart Type**: 라인 차트 (선명한 그라디언트)
- **Points**: 큰 점 (r=4)으로 명확한 데이터 표시
- **Tooltip**: 카드 스타일 floating tooltip
- **Legend**: 하단 중앙, 아이콘 + 텍스트

### CategoryBreakdown

- **Layout**: 수평 막대 (순위대로)
- **Bar Style**: 그라디언트 + 외곽 빛 효과
- **Labels**: 왼쪽에 이름, 오른쪽에 금액/퍼센트
- **Ranking**: 작은 순위 뱃지 표시

### ExpenseByStatus

- **Chart Type**: 도넛 차트
- **Inner Radius**: 60px (적당한 두께)
- **Legend**: 차트 아래 상세 breakdown
- **Colors**: 각 상태별 시맨틱 컬러

### AlertBanner

- **Dismissible**: X 버튼으로 닫기
- **Types**: Error (빨강), Warning (노랑), Info (파랑)
- **Icon**: 왼쪽에 명확한 아이콘
- **Action Button**: 옵션으로 CTA 버튼 추가

### ActivityFeed

- **Timeline**: 왼쪽 수직선으로 시간 흐름 표시
- **Avatar**: 사용자 아바타 + 액션 아이콘 뱃지
- **Timestamp**: 상대 시간 (date-fns)
- **Scrollable**: max-height로 스크롤 영역

### BalanceCard

- **Hero Number**: text-5xl bold로 잔액 강조
- **Trend Badge**: 증감률 + 화살표 아이콘
- **Split Cards**: 수입/지출을 별도 카드로 구분
- **Gradients**: 각 카드에 미묘한 그라디언트 배경

### ApprovalQueue

- **Card List**: 각 항목을 독립 카드로 표시
- **Urgent Indicator**: 애니메이션 빨간 점
- **Quick Action**: Hover 시 빠른 승인 버튼
- **Sorting**: 긴급도/금액/날짜 정렬 지원

## Dark Mode

모든 위젯은 다크 모드를 완벽 지원합니다:

```tsx
// Color classes
className="bg-emerald-100 dark:bg-emerald-950"
className="text-emerald-700 dark:text-emerald-400"
className="border-emerald-200 dark:border-emerald-900"
```

## Accessibility

- **Semantic HTML**: 적절한 HTML 태그 사용
- **ARIA Labels**: 버튼과 인터랙티브 요소에 aria-label
- **Color Contrast**: WCAG AA 이상
- **Focus States**: focus-visible:ring 스타일 적용
- **Screen Readers**: 의미있는 텍스트와 레이블

## Performance

- **Lazy Loading**: 차트 컴포넌트는 필요시 로드
- **Skeleton States**: 로딩 중 스켈레톤 표시
- **Memoization**: useMemo로 정렬/필터링 최적화
- **Animation Budget**: 60fps 유지를 위한 CSS 애니메이션

## Inspiration

이 디자인 시스템은 다음에서 영감을 받았습니다:

- **Financial Dashboards**: Stripe, Linear의 데이터 시각화
- **Editorial Design**: 신문/잡지의 정보 레이아웃
- **Modern Web**: Vercel, Raycast의 정제된 UI

## Future Enhancements

- [ ] 차트 인터랙션 개선 (확대/축소)
- [ ] 더 많은 차트 타입 (Sankey, Treemap)
- [ ] 애니메이션 접근성 옵션 (prefers-reduced-motion)
- [ ] 커스텀 테마 시스템
- [ ] 데이터 export 기능

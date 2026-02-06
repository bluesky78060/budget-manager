# Dashboard Design Details

## Aesthetic Direction
**Industrial-Modern with Data Visualization Focus**

Financial terminal meets contemporary design system with:
- Deep contrast
- Monospace for numbers
- Gradient accents
- Micro-animations
- Bold typography
- Generous spacing

## Component Showcase

### StatCard Variants

```
┌─────────────────────────────────────┐
│  총 예산              [Wallet Icon] │
│                                     │
│  ₩125,000,000                      │
│  이번 연도 총 예산                    │
└─────────────────────────────────────┘
Variant: info (blue gradient)

┌─────────────────────────────────────┐
│  사용 예산            [TrendUp Icon]│
│                                     │
│  ₩89,500,000                       │
│  실행률 71.6%                       │
│  [▲ +12.5%]                        │
└─────────────────────────────────────┘
Variant: success (emerald gradient)

┌─────────────────────────────────────┐
│  승인 대기            [Receipt Icon]│
│                                     │
│  12                                 │
│  승인이 필요한 지출                    │
└─────────────────────────────────────┘
Variant: warning (amber gradient)
```

### BudgetOverview

```
┌───────────────────────────────────────────────┐
│ [Wallet] 예산 실행 현황        [71.6%] ✓     │
├───────────────────────────────────────────────┤
│                                               │
│  [████████████████░░░░░░░░] 71.6%            │
│  (shimmer animation)                          │
│                                               │
│  총 예산        사용 예산      잔여 예산       │
│  ₩125M         ₩89.5M        ₩35.5M          │
│                                               │
│  ┌─────────────────────────────────────────┐ │
│  │ ✓ 예산이 건강하게 집행되고 있습니다      │ │
│  └─────────────────────────────────────────┘ │
│  (emerald background)                         │
└───────────────────────────────────────────────┘
```

### RecentExpenses

```
┌───────────────────────────────────────────────┐
│ [Receipt] 최근 지출 요청    [전체 보기 →]     │
├───────────────────────────────────────────────┤
│ 📱 회의실 장비 구입  [🚨긴급]      ₩2.5M     │
│    IT장비 • 김철수 • 2월 5일                  │
│    [⏰ 대기중]                                │
├───────────────────────────────────────────────┤
│ 📱 사무용품 구매                  ₩450K      │
│    사무비 • 이영희 • 2월 4일                  │
│    [✓ 승인됨]                                 │
├───────────────────────────────────────────────┤
│ ...                                           │
└───────────────────────────────────────────────┘
```

### PendingApprovals (권한자용)

```
┌───────────────────────────────────────────────┐
│ [CheckSquare] 승인 대기                       │
├───────────────────────────────────────────────┤
│                                               │
│           ┌─────────────┐                     │
│           │ 대기중인 요청 │                     │
│           │     12      │                     │
│           └─────────────┘                     │
│        (large number display)                 │
│                                               │
│  ┌─────────────────────────────────────────┐ │
│  │ ⚠ 긴급 요청 3건                          │ │
│  │   빠른 처리가 필요합니다                   │ │
│  └─────────────────────────────────────────┘ │
│  (amber alert box)                            │
│                                               │
│  [승인하러 가기 →]                             │
│  (full-width CTA button)                      │
└───────────────────────────────────────────────┘
```

### QuickActions

```
┌───────────────────────────────────────────────┐
│ [Zap] 빠른 작업                                │
├───────────────────────────────────────────────┤
│  ┌──────────────┐  ┌──────────────┐          │
│  │   [Receipt]  │  │   [Wallet]   │          │
│  │   지출 요청   │  │   출납 기록   │          │
│  └──────────────┘  └──────────────┘          │
│  ┌──────────────┐  ┌──────────────┐          │
│  │  [PlusCircle]│  │  [BarChart3] │          │
│  │   예산 관리   │  │    보고서    │          │
│  └──────────────┘  └──────────────┘          │
└───────────────────────────────────────────────┘
(2x2 grid, gradient backgrounds)
```

### RecentTransactions

```
┌───────────────────────────────────────────────┐
│ [Wallet] 최근 출납 기록    [전체 보기 →]      │
│                                               │
│  ┌─────────────────────────────────────────┐ │
│  │ 현재 잔액           [Wallet Icon]        │ │
│  │ ₩42,500,000                             │ │
│  └─────────────────────────────────────────┘ │
│  (blue gradient card)                         │
├───────────────────────────────────────────────┤
│ [↓] 정부 보조금 입금               +₩10M     │
│     보조금 • 2월 5일  잔액 ₩42.5M            │
├───────────────────────────────────────────────┤
│ [↑] 사무실 임차료                  -₩3M      │
│     운영비 • 2월 3일  잔액 ₩32.5M            │
├───────────────────────────────────────────────┤
│ ...                                           │
└───────────────────────────────────────────────┘
(income: green, expense: red)
```

## Layout Structure (Desktop)

```
┌─────────────────────────────────────────────────────────────┐
│  안녕하세요, 김철수님                                          │
│  오늘의 예산 현황을 확인해보세요                               │
└─────────────────────────────────────────────────────────────┘

┌──────────┬──────────┬──────────┬──────────┐
│ 총 예산   │ 사용 예산 │ 승인 대기 │ 현재 잔액 │
│ ₩125M    │ ₩89.5M   │    12    │ ₩42.5M  │
└──────────┴──────────┴──────────┴──────────┘

┌─────────────────────────────────┬───────────────┐
│  예산 실행 현황                  │  승인 대기     │
│  [Progress bar with details]    │  [Count: 12]  │
│                                 │               │
│                                 ├───────────────┤
│                                 │  빠른 작업     │
├─────────────────────────────────┤  [4 buttons]  │
│  최근 지출 요청                  │               │
│  [5 expense items]              ├───────────────┤
│                                 │  최근 출납     │
│                                 │  [5 items]    │
└─────────────────────────────────┴───────────────┘
```

## Responsive Behavior

### Mobile (< 768px)
- Stats: 1 column
- Main content: 1 column (stacked)

### Tablet (768px - 1024px)
- Stats: 2 columns
- Main content: 1 column

### Desktop (> 1024px)
- Stats: 4 columns
- Main content: 2/3 + 1/3 columns

## Color Palette

### Primary Colors
- Slate: #64748b (borders, icons)
- Blue: #3b82f6 (info)
- Emerald: #10b981 (success)
- Amber: #f59e0b (warning)
- Rose: #f43f5e (danger)

### Gradients
```css
/* Info */
from-blue-50 to-indigo-50/50
dark:from-blue-950/30 dark:to-indigo-950/20

/* Success */
from-emerald-50 to-teal-50/30
dark:from-emerald-950/30 dark:to-teal-950/20

/* Warning */
from-amber-50 to-orange-50/30
dark:from-amber-950/30 dark:to-orange-950/20

/* Danger */
from-rose-50 to-red-50/30
dark:from-rose-950/30 dark:to-red-950/20
```

## Animation Details

### Hover Effects
```css
transition-all duration-300
hover:scale-[1.02]
hover:shadow-lg
hover:-translate-y-0.5
```

### Progress Shimmer
```css
@keyframes shimmer {
  from { transform: translateX(-100%); }
  to { transform: translateX(100%); }
}
```

### Loading States
- Skeleton screens with pulse animation
- Smooth fade-in on data load

## Typography Scale

### Headings
- Page Title: `text-3xl font-bold tracking-tight`
- Card Title: `text-lg font-semibold`
- Section Title: `text-sm font-medium`

### Numbers
- Large: `text-5xl font-bold font-mono`
- Medium: `text-3xl font-bold font-mono`
- Small: `text-base font-mono font-semibold`

### Body
- Regular: `text-sm text-muted-foreground`
- Small: `text-xs text-muted-foreground`

## Accessibility

- Semantic HTML
- ARIA labels
- Keyboard navigation
- Focus indicators
- Color contrast (WCAG AA)

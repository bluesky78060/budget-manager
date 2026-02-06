# Dashboard Layout Documentation

## Overview

This document describes the dashboard layout system for the Budget Manager application. The layout features a modern, visually stunning design with a refined editorial aesthetic.

## Design Philosophy

**Aesthetic Direction: Refined Editorial with Geometric Precision**

- **Typography**: Combination of serif fonts for headings (elegant, authoritative) and monospace for data (precise, technical)
- **Color Strategy**: Violet-to-indigo gradient system with sophisticated shadows and transparency layers
- **Spatial Composition**: Clean grid patterns with subtle background decorations, generous spacing
- **Motion**: Smooth transitions, hover states with scale transforms, staggered animations
- **Visual Details**: Gradient orbs, subtle grid backgrounds, ring effects on avatars, shadow depth

## File Structure

```
/Users/leechanhee/budget-manager/src/
├── components/
│   └── layout/
│       ├── Sidebar.tsx           # Collapsible navigation sidebar
│       ├── Header.tsx             # Top header with search and notifications
│       └── DashboardLayout.tsx    # Main layout wrapper component
└── app/
    └── (dashboard)/
        ├── layout.tsx             # Next.js layout for dashboard routes
        ├── dashboard/
        │   └── page.tsx          # Dashboard homepage
        ├── budget/
        │   └── page.tsx
        ├── expenses/
        │   └── page.tsx
        ├── cashbook/
        │   └── page.tsx
        ├── reports/
        │   └── page.tsx
        └── settings/
            └── page.tsx
```

## Components

### 1. Sidebar (`/Users/leechanhee/budget-manager/src/components/layout/Sidebar.tsx`)

**Features:**
- Collapsible with smooth transitions (260px expanded, 72px collapsed)
- Logo section with gradient branding
- Navigation items with:
  - Active state indicators (vertical accent bar)
  - Icon animations on hover (scale effect)
  - Tooltips in collapsed state
- User profile section at bottom with avatar, email
- Quick action buttons (Profile, Logout)
- Collapse/expand toggle button

**Navigation Routes:**
- 대시보드 (`/dashboard`) - LayoutDashboard icon
- 예산관리 (`/budget`) - Wallet icon
- 지출관리 (`/expenses`) - Receipt icon
- 출납관리 (`/cashbook`) - BookOpen icon
- 보고서 (`/reports`) - FileText icon
- 설정 (`/settings`) - Settings icon

**Responsive Behavior:**
- Desktop: Fixed sidebar, always visible
- Mobile/Tablet: Sheet overlay (triggered from header menu button)

### 2. Header (`/Users/leechanhee/budget-manager/src/components/layout/Header.tsx`)

**Features:**
- Dynamic page title with gradient accent bar
- Search bar with:
  - Expanding focus animation (240px → 320px)
  - Keyboard shortcut indicator (⌘K)
  - Icon color transition on focus
- Notifications dropdown:
  - Badge with unread count
  - Scrollable notification list
  - "View All" action
- User menu dropdown:
  - Avatar with gradient fallback
  - Profile info
  - Settings and help links
  - Logout action

**Mobile Behavior:**
- Hamburger menu button (< lg breakpoint)
- Condensed search bar
- Responsive dropdown positioning

### 3. DashboardLayout (`/Users/leechanhee/budget-manager/src/components/layout/DashboardLayout.tsx`)

**Features:**
- Main layout wrapper combining Sidebar + Header
- Automatic title detection from route pathname
- Subtle grid pattern background decoration
- Responsive padding and max-width constraints (1600px)
- Fade-in and slide-up animations on page load
- Mobile sheet integration for sidebar

**Route Title Mapping:**
```typescript
const routeTitles: Record<string, string> = {
  '/dashboard': '대시보드',
  '/budget': '예산관리',
  '/expenses': '지출관리',
  '/cashbook': '출납관리',
  '/reports': '보고서',
  '/settings': '설정',
};
```

## Usage

### Basic Implementation

Any page inside the `(dashboard)` route group automatically gets the layout:

```tsx
// /Users/leechanhee/budget-manager/src/app/(dashboard)/your-page/page.tsx
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function YourPage() {
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="font-serif">Your Title</CardTitle>
        </CardHeader>
        <CardContent>
          {/* Your content */}
        </CardContent>
      </Card>
    </div>
  );
}
```

The layout automatically:
- Shows the correct page title in the header
- Highlights the active navigation item
- Applies consistent spacing and animations
- Handles responsive behavior

### Custom Title Override

To override the automatic title detection:

```tsx
// In your page component
export const metadata = {
  title: 'Custom Title',
};
```

## Design Tokens

### Colors
- Primary gradient: `from-violet-600 to-indigo-600`
- Accent colors: Violet, Indigo
- Shadow colors: Violet with low opacity for depth

### Typography
- Headings: `font-serif` (elegant, editorial)
- Data/metrics: `font-mono` (precise, technical)
- Labels: `tracking-wide` or `tracking-wider` (spacious)

### Spacing
- Sidebar width (expanded): `260px`
- Sidebar width (collapsed): `72px`
- Header height: `64px`
- Content padding: `24px`
- Content max-width: `1600px`

### Animations
- Duration: `300ms` (default), `500ms` (page transitions)
- Easing: CSS defaults (ease-in-out)
- Stagger delay: `100ms` per item

### Effects
- Grid pattern: `14px x 24px` subtle gray lines
- Gradient orbs: Blurred, low opacity backgrounds
- Shadows: Multi-layer with color tints
- Rings: 2px border on avatars

## Responsive Breakpoints

```css
lg: 1024px  /* Sidebar switches to fixed/sheet */
md: 768px   /* Stats grid changes columns */
xl: 1280px  /* Maximum grid columns */
```

## Example: Dashboard Page

The dashboard page demonstrates the layout capabilities:

```
/Users/leechanhee/budget-manager/src/app/(dashboard)/dashboard/page.tsx
```

Features shown:
- Stat cards with gradient icons and orbs
- Trend indicators (up/down arrows)
- Recent activity list with hover states
- Responsive grid layouts
- Staggered animations

## Testing the Layout

1. **Build the project:**
   ```bash
   cd /Users/leechanhee/budget-manager
   npm run build
   ```

2. **Run dev server:**
   ```bash
   npm run dev
   ```

3. **Visit routes:**
   - http://localhost:3000/dashboard
   - http://localhost:3000/budget
   - http://localhost:3000/expenses
   - etc.

4. **Test responsive behavior:**
   - Resize browser to < 1024px to trigger mobile sidebar
   - Test sidebar collapse/expand functionality
   - Verify search bar focus behavior
   - Check dropdown menus

## Extending the Layout

### Adding a New Route

1. Create directory in `(dashboard)`:
   ```bash
   mkdir -p src/app/\(dashboard\)/new-page
   ```

2. Add page component:
   ```tsx
   // src/app/(dashboard)/new-page/page.tsx
   export default function NewPage() {
     return <div>Content</div>;
   }
   ```

3. Add route title mapping in `DashboardLayout.tsx`:
   ```tsx
   const routeTitles: Record<string, string> = {
     // ... existing routes
     '/new-page': '새 페이지',
   };
   ```

4. Add navigation item in `Sidebar.tsx`:
   ```tsx
   const navigation = [
     // ... existing items
     { name: '새 페이지', href: '/new-page', icon: YourIcon },
   ];
   ```

## Dependencies

Required shadcn/ui components:
- Button
- Avatar
- DropdownMenu
- Sheet
- Badge
- Card
- Input

Required icons (lucide-react):
- LayoutDashboard, Wallet, Receipt, BookOpen, FileText, Settings
- ChevronLeft, LogOut, User, Search, Bell, Menu
- (Additional icons as needed)

## Notes

- All components are client-side rendered (`'use client'`)
- Uses Next.js App Router conventions
- Fully TypeScript typed
- Accessible with proper ARIA attributes
- Optimized for performance with CSS transitions
- Dark mode compatible via CSS variables

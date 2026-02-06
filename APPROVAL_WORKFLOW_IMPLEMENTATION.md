# Approval Workflow UI Implementation

This document describes the approval workflow UI implementation for the budget manager system.

## Files Created/Modified

### 1. Hooks (`src/hooks/`)
- **useApprovals.ts** - Custom hooks for approval management
  - `usePendingApprovals()` - Fetch pending approvals for current user
  - `useApproveExpense()` - Approve an expense
  - `useRejectExpense()` - Reject an expense with reason
  - `useExpenseApprovalHistory()` - Get approval history for an expense

### 2. Components (`src/components/approval/`)
- **ApprovalTimeline.tsx** - Timeline view of approval history
  - Shows each approval step with status (approved/rejected/pending)
  - Displays approver info, timestamps, and comments
  - Visual differentiation with icons and colors

- **ApprovalSteps.tsx** - Step indicator component
  - Shows progress through approval stages
  - Visual representation of current step vs total steps
  - Role labels for each step (Team Leader → Accountant → Admin)

- **ApprovalActions.tsx** - Approval/rejection action buttons
  - Approve button (green) with confirmation
  - Reject button (red) that opens modal for reason input
  - Only visible when user has approval permission

- **PendingApprovalCard.tsx** - Card for displaying pending approval
  - Shows expense summary (title, amount, category)
  - Requester information
  - Quick access to approve/reject
  - Urgent badge for priority items

- **RejectModal.tsx** - Modal dialog for rejection
  - Required reason input (textarea)
  - Validation for empty reason
  - Warning message about irreversibility

- **ApprovalBadge.tsx** - Hook for approval count
  - Auto-refreshes every 30 seconds
  - Used for sidebar badge display

### 3. Pages (`src/app/(dashboard)/approvals/`)
- **page.tsx** - Main approvals page
  - List of all pending approvals for current user
  - Sorting options (urgent, amount, date)
  - Statistics dashboard (total, urgent, amount)
  - Empty state when no approvals pending

### 4. API Routes (Already Exist)
- **GET /api/expenses/pending-approvals** - Get pending approvals
- **POST /api/expenses/[id]/approve** - Approve an expense
- **POST /api/expenses/[id]/reject** - Reject an expense
- **GET /api/expenses/[id]/approval-history** - Get approval history

### 5. Layout Updates
- **src/components/layout/Sidebar.tsx** (Modified)
  - Added "승인대기" menu item
  - Badge counter for pending approvals
  - Animated pulse effect for attention

## Design Aesthetic

The approval workflow UI follows a **clean, professional design** with:

- **Color Palette**:
  - Violet/Indigo gradient for primary actions
  - Emerald green for approvals
  - Rose red for rejections
  - Subtle shadows and transparency layers

- **Typography**:
  - Clear hierarchy with bold headers
  - Monospace fonts for codes
  - Korean-optimized spacing

- **Motion**:
  - Smooth transitions on hover/focus
  - Pulse animation for urgent items
  - Subtle scale effects on interactive elements

- **Visual Details**:
  - Gradient backgrounds for status cards
  - Timeline connector lines
  - Icon-based status indicators
  - Layered card shadows

## User Flow

### Approver Flow
1. User sees badge count in sidebar for pending approvals
2. Clicks "승인대기" menu item
3. Views dashboard with statistics and list of pending items
4. Can sort by urgent, amount, or date
5. For each item:
   - View summary information
   - Click "상세보기" for full details
   - Click "승인" to approve immediately
   - Click "거절" to open rejection modal
6. After action, list refreshes automatically

### Approval Process
The system supports multi-step approval based on amount:
- < 1M KRW: Team Leader only (1 step)
- 1M-5M KRW: Team Leader → Accountant (2 steps)
- ≥ 5M KRW: Team Leader → Accountant → Admin (3 steps)

## Technical Notes

- Uses React hooks for state management
- Integrates with existing Prisma schema
- Role-based permissions from `/lib/permissions.ts`
- Approval workflow logic in `/lib/approval-workflow.ts`
- Toast notifications via `sonner`
- Form validation with error states
- Optimistic UI updates after actions

## Future Enhancements

- Real-time updates via WebSocket
- Email notifications for approval requests
- Bulk approval actions
- Approval delegation when user is unavailable
- Approval history export
- Mobile-optimized responsive design

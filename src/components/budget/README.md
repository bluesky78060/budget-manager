# Budget Category Components

Neo-brutalist design system for budget category management with bold typography, sharp contrasts, and clear visual hierarchy.

## Components

### CategoryTree

Hierarchical tree view of budget categories with expand/collapse functionality.

**Features:**
- Expandable/collapsible nodes with chevron indicators
- Folder icons for parents, file icons for leaves
- Click to select category
- Inline add/edit/delete buttons (visible on hover)
- Bold neo-brutalist aesthetic with thick borders and shadows
- Korean labels

**Usage:**

```tsx
import { CategoryTree } from '@/components/budget/CategoryTree'

export default function BudgetPage() {
  return (
    <CategoryTree
      onSelectCategory={(category) => {
        console.log('Selected:', category)
      }}
      selectedCategoryId={selectedId}
    />
  )
}
```

### CategoryForm

Modal dialog form for creating and editing categories.

**Features:**
- Create and Update modes
- Form validation with react-hook-form + zod
- Fields: name, code, parent category select
- Bold buttons with shadow effects
- Responsive layout

**Usage:**

```tsx
import { CategoryForm } from '@/components/budget/CategoryForm'

const [open, setOpen] = useState(false)
const [mode, setMode] = useState<'create' | 'update'>('create')

<CategoryForm
  open={open}
  onClose={() => setOpen(false)}
  onSubmit={async (values) => {
    // Handle create/update
    await createCategory(values)
  }}
  categories={categories}
  initialData={editingCategory}
  mode={mode}
/>
```

### useBudgetCategories Hook

Custom hook for category CRUD operations with optimistic updates.

**API:**

```tsx
const {
  categories,      // BudgetCategory[]
  loading,         // boolean
  error,           // string | null
  fetchCategories, // () => Promise<void>
  createCategory,  // (input) => Promise<void>
  updateCategory,  // (input) => Promise<void>
  deleteCategory,  // (id) => Promise<void>
} = useBudgetCategories()
```

## Design System

**Aesthetic Direction:** Neo-Brutalist Financial

### Typography
- Font: System font stack with bold weights (700-900)
- Tracking: Tight tracking for headers, wide tracking for labels
- Case: Uppercase for labels, title case for content

### Colors
- Primary: Pure black/white with system dark mode
- Borders: 2px solid black/white
- Backgrounds: Subtle gradients with black/white opacity

### Shadows
- Dialog: `shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]`
- Buttons: `shadow-[4px_4px_0px_0px_rgba(0,0,0,0.3)]`
- Hover: Translate + reduce shadow for pressed effect

### Motion
- Transitions: `transition-all` with transform on hover
- Button press: `translate-x-[2px] translate-y-[2px]`
- No spring animations, direct transitions only

## API Requirements

These components expect the following API endpoints:

### GET /api/budget/categories
Returns array of all categories.

**Response:**
```json
[
  {
    "id": "clxxx",
    "name": "인건비",
    "code": "1000",
    "parentId": null,
    "createdAt": "2024-01-01T00:00:00Z",
    "updatedAt": "2024-01-01T00:00:00Z"
  }
]
```

### POST /api/budget/categories
Creates a new category.

**Request:**
```json
{
  "name": "급여",
  "code": "1100",
  "parentId": "clxxx"
}
```

### PUT /api/budget/categories/[id]
Updates an existing category.

**Request:**
```json
{
  "name": "급여",
  "code": "1100",
  "parentId": "clxxx"
}
```

### DELETE /api/budget/categories/[id]
Deletes a category.

**Response:** 204 No Content

## Files

```
/Users/leechanhee/budget-manager/src/
├── components/budget/
│   ├── CategoryTree.tsx      # Main tree component
│   ├── CategoryForm.tsx      # Create/edit form dialog
│   └── README.md             # This file
└── hooks/
    └── useBudgetCategories.ts # CRUD hook
```

## Next Steps

1. Implement API routes in `/src/app/api/budget/categories/`
2. Add drag-and-drop reordering (optional)
3. Add search/filter functionality
4. Add bulk operations (import/export)

# Shared Components

Reusable UI components for the budget-manager application.

## DataTable

A fully-featured, type-safe data table component built on top of shadcn/ui Table.

### Features

- **Type-safe with TypeScript generics** - Full type inference for row data
- **Sorting** - Click column headers to sort (ascending/descending)
- **Pagination** - Configurable page sizes with prev/next navigation
- **Search/Filter** - Built-in search with customizable search keys
- **Row Selection** - Multi-select rows with checkboxes
- **Actions** - Add custom action buttons per row (edit, delete, etc.)
- **Empty State** - Customizable empty state display
- **Loading State** - Skeleton loading with configurable rows
- **Row Click** - Handle row click events
- **Nested Data Access** - Support for nested object properties (e.g., "user.name")
- **Custom Cell Rendering** - Format cells with custom renderers
- **Korean Labels** - All UI text in Korean

### Basic Usage

```tsx
import { DataTable } from "@/components/shared"

interface Expense {
  id: string
  title: string
  amount: number
  date: Date
}

function ExpensesPage() {
  const expenses: Expense[] = [
    { id: "1", title: "점심", amount: 12000, date: new Date() }
  ]

  return (
    <DataTable
      data={expenses}
      columns={[
        { accessor: "title", header: "제목" },
        {
          accessor: "amount",
          header: "금액",
          cell: (value) => `${value.toLocaleString()}원`
        },
        {
          accessor: "date",
          header: "날짜",
          cell: (value) => value.toLocaleDateString("ko-KR")
        },
      ]}
      searchable
      onRowClick={(row) => console.log(row)}
    />
  )
}
```

### Advanced Usage

```tsx
<DataTable
  data={expenses}
  columns={[
    { accessor: "title", header: "제목", sortable: true },
    { accessor: "amount", header: "금액", width: "20%" },
  ]}

  // Pagination
  pageSize={20}
  pageSizeOptions={[10, 20, 50, 100]}

  // Search
  searchable
  searchPlaceholder="지출 검색..."
  searchKeys={["title", "category"]}

  // Selection
  selectable
  onSelectionChange={(selected) => console.log(selected)}

  // Actions
  actions={[
    {
      label: "수정",
      icon: <Pencil />,
      onClick: (row) => handleEdit(row),
      variant: "ghost",
    },
    {
      label: "삭제",
      icon: <Trash2 />,
      onClick: (row) => handleDelete(row),
      variant: "destructive",
      show: (row) => row.status !== "locked",
    },
  ]}

  // Sorting
  defaultSortKey="amount"
  defaultSortDirection="desc"

  // Custom empty state
  emptyState={<CustomEmptyState />}

  // Loading state
  loading={isLoading}
  loadingRows={8}

  // Row styling
  rowClassName={(row) =>
    row.amount > 50000 ? "bg-yellow-50" : ""
  }
/>
```

### API Reference

#### DataTableProps<T>

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `data` | `T[]` | required | Array of data to display |
| `columns` | `DataTableColumn<T>[]` | required | Column definitions |
| `pageSize` | `number` | `10` | Initial page size |
| `pageSizeOptions` | `number[]` | `[10, 20, 50, 100]` | Available page sizes |
| `showPagination` | `boolean` | `true` | Show pagination controls |
| `searchable` | `boolean` | `false` | Enable search bar |
| `searchPlaceholder` | `string` | `"검색..."` | Search input placeholder |
| `searchKeys` | `(keyof T)[]` | all keys | Keys to search in |
| `selectable` | `boolean` | `false` | Enable row selection |
| `selectedRows` | `Set<number>` | - | Controlled selected rows |
| `onSelectionChange` | `(Set<number>) => void` | - | Selection change handler |
| `actions` | `DataTableAction<T>[]` | - | Row action buttons |
| `onRowClick` | `(row: T, index: number) => void` | - | Row click handler |
| `emptyState` | `ReactNode` | default message | Custom empty state |
| `loading` | `boolean` | `false` | Show loading skeleton |
| `loadingRows` | `number` | `5` | Number of skeleton rows |
| `className` | `string` | - | Container class name |
| `rowClassName` | `string \| ((row, index) => string)` | - | Row class name |
| `defaultSortKey` | `keyof T` | - | Initial sort column |
| `defaultSortDirection` | `"asc" \| "desc"` | `"asc"` | Initial sort direction |

#### DataTableColumn<T>

| Property | Type | Description |
|----------|------|-------------|
| `accessor` | `keyof T \| string` | Property key or nested path |
| `header` | `string` | Column header text |
| `cell` | `(value, row, index) => ReactNode` | Custom cell renderer |
| `sortable` | `boolean` | Enable sorting (default: true) |
| `width` | `string` | Column width (CSS value) |
| `className` | `string` | Cell class name |
| `headerClassName` | `string` | Header class name |

#### DataTableAction<T>

| Property | Type | Description |
|----------|------|-------------|
| `label` | `string` | Button label |
| `onClick` | `(row, index) => void` | Click handler |
| `icon` | `ReactNode` | Button icon |
| `variant` | `ButtonVariant` | Button variant |
| `show` | `(row) => boolean` | Conditional visibility |

### Examples

See `DataTable.example.tsx` for comprehensive usage examples:

1. Simple expense table
2. Table with row selection and actions
3. Custom empty state
4. Loading state
5. Advanced pagination and sorting
6. Nested data access
7. Custom row styling

### Design Philosophy

The DataTable component follows an **editorial aesthetic**:

- **Clean typography** - Carefully chosen font sizes and weights
- **Generous spacing** - Breathing room for content
- **Subtle interactions** - Smooth hover states and transitions
- **Accessible** - Proper ARIA labels and keyboard navigation
- **Responsive** - Horizontal scroll on smaller screens
- **Korean-first** - All labels in Korean for local audience

### Performance

- **Memoized filtering and sorting** - Only recalculates when data changes
- **Pagination** - Only renders visible rows
- **Efficient re-renders** - Optimized with React.useMemo and proper dependencies

### Accessibility

- Checkbox selection with ARIA labels
- Keyboard navigation support
- Semantic HTML structure
- Screen reader friendly
- Focus visible states

---

**Created:** 2026-02-06
**Author:** Claude Code (Designer-Turned-Developer)

#!/bin/bash

echo "=== Budget Manager Dashboard Layout Verification ==="
echo ""

# Check component files
echo "1. Checking Layout Components..."
files=(
  "src/components/layout/Sidebar.tsx"
  "src/components/layout/Header.tsx"
  "src/components/layout/DashboardLayout.tsx"
  "src/app/(dashboard)/layout.tsx"
)

for file in "${files[@]}"; do
  if [ -f "$file" ]; then
    echo "   ✓ $file"
  else
    echo "   ✗ $file (MISSING)"
  fi
done

echo ""
echo "2. Checking Dashboard Routes..."
routes=(
  "src/app/(dashboard)/dashboard/page.tsx"
  "src/app/(dashboard)/budget/page.tsx"
  "src/app/(dashboard)/expenses/page.tsx"
  "src/app/(dashboard)/cashbook/page.tsx"
  "src/app/(dashboard)/reports/page.tsx"
  "src/app/(dashboard)/settings/page.tsx"
)

for route in "${routes[@]}"; do
  if [ -f "$route" ]; then
    echo "   ✓ $route"
  else
    echo "   ✗ $route (MISSING)"
  fi
done

echo ""
echo "3. Build Test..."
npm run build > /dev/null 2>&1
if [ $? -eq 0 ]; then
  echo "   ✓ Build successful"
else
  echo "   ✗ Build failed - check errors above"
  exit 1
fi

echo ""
echo "4. File Statistics..."
echo "   Sidebar: $(wc -l < src/components/layout/Sidebar.tsx) lines"
echo "   Header: $(wc -l < src/components/layout/Header.tsx) lines"
echo "   Layout: $(wc -l < src/components/layout/DashboardLayout.tsx) lines"

echo ""
echo "=== Verification Complete ==="
echo ""
echo "To run the dashboard:"
echo "  npm run dev"
echo "  Visit: http://localhost:3000/dashboard"

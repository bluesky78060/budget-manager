#!/bin/bash

echo "=========================================="
echo "Database Reset Script"
echo "=========================================="
echo ""
echo "This will:"
echo "  1. Drop all tables"
echo "  2. Re-run all migrations"
echo "  3. Seed test data"
echo ""
read -p "Are you sure? (y/N) " -n 1 -r
echo ""

if [[ ! $REPLY =~ ^[Yy]$ ]]; then
  echo "Cancelled."
  exit 1
fi

echo ""
echo "Resetting database..."
npx prisma migrate reset --force

echo ""
echo "Database reset complete!"
echo ""
echo "=========================================="
echo "Test accounts created:"
echo "=========================================="
echo "- admin@example.com / admin123 (ADMIN)"
echo "- accountant@example.com / test123 (ACCOUNTANT)"
echo "- leader@example.com / test123 (LEADER)"
echo "- member@example.com / test123 (MEMBER)"
echo "- viewer@example.com / test123 (VIEWER)"
echo ""
echo "You can now run 'npm run dev' to start the application."
echo "=========================================="

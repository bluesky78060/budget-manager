# Database Migrations

This directory contains all database migrations for the Budget Manager application.

## Overview

We use Prisma Migrate to manage database schema changes. Each migration is stored as a timestamped directory with SQL and metadata.

## Common Commands

### Development

```bash
# Create a new migration after schema changes
npx prisma migrate dev --name <migration_name>

# Reset database and apply all migrations
npx prisma migrate reset

# View migration status
npx prisma migrate status

# Apply pending migrations
npx prisma migrate deploy
```

### Production

```bash
# Apply migrations in production
npx prisma migrate deploy

# This command:
# - Does NOT create new migrations
# - Does NOT ask for confirmation
# - Does NOT seed the database
# - Only applies pending migrations
```

## Migration Workflow

### 1. Making Schema Changes

Edit `prisma/schema.prisma`:

```prisma
model User {
  id    String @id @default(cuid())
  email String @unique
  name  String
  // Add new field
  phone String?
}
```

### 2. Create Migration

```bash
npx prisma migrate dev --name add_user_phone
```

This will:
- Generate SQL migration file
- Apply migration to development database
- Regenerate Prisma Client

### 3. Review Migration

Check the generated SQL in:
```
prisma/migrations/YYYYMMDDHHMMSS_add_user_phone/migration.sql
```

### 4. Commit to Git

```bash
git add prisma/migrations
git add prisma/schema.prisma
git commit -m "feat: add phone field to User model"
```

### 5. Deploy to Production

```bash
# On production server
npx prisma migrate deploy
```

## Best Practices

### Migration Naming

Use descriptive names following this pattern:
- `add_<field>_to_<table>` - Adding fields
- `remove_<field>_from_<table>` - Removing fields
- `create_<table>` - Creating tables
- `update_<table>_<description>` - Modifying tables
- `add_<index>_index` - Adding indexes

Examples:
```bash
npx prisma migrate dev --name create_audit_logs
npx prisma migrate dev --name add_email_index_to_users
npx prisma migrate dev --name update_budget_add_quarter
```

### Schema Changes

**Safe Changes** (can be done anytime):
- Adding optional fields
- Adding new models
- Adding indexes
- Expanding field length

**Breaking Changes** (need data migration):
- Removing fields
- Making fields required
- Changing field types
- Adding unique constraints

### Data Migrations

For complex data transformations, create a custom migration:

```bash
# 1. Create empty migration
npx prisma migrate dev --create-only --name custom_data_migration

# 2. Edit the SQL file to add data transformation
# prisma/migrations/XXXXXX_custom_data_migration/migration.sql

# 3. Apply migration
npx prisma migrate dev
```

Example data migration:
```sql
-- Update existing records
UPDATE users
SET role = 'MEMBER'
WHERE role IS NULL;

-- Make field required after data migration
ALTER TABLE users
ALTER COLUMN role SET NOT NULL;
```

## Troubleshooting

### Migration Failed

```bash
# Mark failed migration as rolled back
npx prisma migrate resolve --rolled-back <migration_name>

# Or mark as applied if it partially succeeded
npx prisma migrate resolve --applied <migration_name>
```

### Reset Everything

```bash
# WARNING: This deletes all data!
npx prisma migrate reset --force
```

### Schema Out of Sync

```bash
# Generate migration from current schema
npx prisma migrate dev

# Or push schema without creating migration (dev only)
npx prisma db push
```

### View Current Schema

```bash
# Introspect database
npx prisma db pull

# Open Prisma Studio
npx prisma studio
```

## Migration History

### Initial Setup (2025-02-06)

Created base schema with:
- User management (users, teams)
- Budget management (budget_categories, budgets)
- Expense management (expenses, approvals)
- Attachments
- Transactions
- Audit logs

## Environment-Specific Notes

### Development
- Use `npx prisma migrate dev` for schema changes
- Database can be reset anytime
- Seed data available via `npx prisma db seed`

### Staging
- Test migrations before production
- Use `npx prisma migrate deploy`
- Keep database in sync with production schema

### Production
- Only use `npx prisma migrate deploy`
- Never use `migrate dev` or `migrate reset`
- Always backup database before migrations
- Test migrations in staging first
- Plan for downtime if needed

## References

- [Prisma Migrate Docs](https://www.prisma.io/docs/concepts/components/prisma-migrate)
- [Migration Guide](https://www.prisma.io/docs/guides/migrate)
- [Schema Reference](https://www.prisma.io/docs/reference/api-reference/prisma-schema-reference)

# Scripts

Utility scripts for Budget Manager development and deployment.

## Available Scripts

### `setup.sh`

**Purpose:** Complete initial setup for development environment

**Usage:**
```bash
./scripts/setup.sh
```

**What it does:**
1. Checks Node.js version (requires 18+)
2. Installs npm dependencies
3. Creates `.env` file from template (if not exists)
4. Starts PostgreSQL with Docker (optional)
5. Runs database migrations
6. Seeds test data
7. Generates Prisma Client

**When to use:**
- First time setting up the project
- After cloning the repository
- When setting up a new development environment

### `reset-db.sh`

**Purpose:** Reset database to clean state with fresh test data

**Usage:**
```bash
./scripts/reset-db.sh
```

**What it does:**
1. Asks for confirmation
2. Drops all database tables
3. Re-runs all migrations
4. Seeds fresh test data

**When to use:**
- Database schema is corrupted
- Need fresh test data
- Want to start over with clean database

⚠️ **Warning:** This will delete ALL data in your database!

### `start-production.sh`

**Purpose:** Start production server with proper configuration

**Usage:**
```bash
./scripts/start-production.sh
```

**What it does:**
1. Checks environment variables
2. Runs production migrations
3. Builds Next.js application
4. Starts production server

**When to use:**
- Deploying to production
- Running in production mode locally

## Development Workflow

### Initial Setup

```bash
# 1. Clone repository
git clone <repo-url>
cd budget-manager

# 2. Run setup
./scripts/setup.sh

# 3. Start development
npm run dev
```

### Daily Development

```bash
# Start development server
npm run dev

# If database issues, reset
./scripts/reset-db.sh
```

### Before Committing

```bash
# Run linter
npm run lint

# Check types
npx tsc --noEmit

# Test build
npm run build
```

## Manual Database Commands

### Migrations

```bash
# Create new migration
npx prisma migrate dev --name <description>

# Apply migrations (production)
npx prisma migrate deploy

# Check migration status
npx prisma migrate status

# Mark migration as applied/rolled back
npx prisma migrate resolve --applied <migration_name>
npx prisma migrate resolve --rolled-back <migration_name>
```

### Seeding

```bash
# Run seed script
npx prisma db seed

# Or directly
npx ts-node prisma/seed.ts
```

### Prisma Studio

```bash
# Open visual database editor
npx prisma studio
```

Opens at `http://localhost:5555`

## Docker Commands

### Start Services

```bash
# Start PostgreSQL and Adminer
docker-compose up -d

# View logs
docker-compose logs -f

# Stop services
docker-compose down

# Stop and remove volumes (deletes data)
docker-compose down -v
```

### Database Access

```bash
# Connect to PostgreSQL container
docker exec -it budget-manager-postgres psql -U budget_user -d budget_manager

# Backup database
docker exec budget-manager-postgres pg_dump -U budget_user budget_manager > backup.sql

# Restore database
docker exec -i budget-manager-postgres psql -U budget_user budget_manager < backup.sql
```

## Troubleshooting

### Permission Denied

```bash
chmod +x scripts/*.sh
```

### Port Already in Use

```bash
# Find process using port
lsof -i :3000
lsof -i :5432

# Kill process
kill -9 <PID>
```

### Database Connection Issues

1. Check PostgreSQL is running:
   ```bash
   docker ps
   ```

2. Check DATABASE_URL in `.env`

3. Test connection:
   ```bash
   npx prisma db pull
   ```

### Migration Conflicts

```bash
# Reset migrations (deletes data)
npx prisma migrate reset

# Or resolve manually
npx prisma migrate resolve --rolled-back <migration_name>
```

## Environment Variables

Required in `.env`:

```bash
DATABASE_URL="postgresql://budget_user:budget_password@localhost:5432/budget_manager"
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="<generate-with-openssl>"
```

Generate secret:
```bash
openssl rand -base64 32
```

## Test Accounts

After running seed script:

| Email | Password | Role |
|-------|----------|------|
| admin@example.com | admin123 | ADMIN |
| accountant@example.com | test123 | ACCOUNTANT |
| leader@example.com | test123 | LEADER |
| member@example.com | test123 | MEMBER |
| viewer@example.com | test123 | VIEWER |

## Additional Resources

- [Prisma Docs](https://www.prisma.io/docs)
- [Next.js Docs](https://nextjs.org/docs)
- [Docker Docs](https://docs.docker.com)

For more details, see [SETUP.md](../SETUP.md) in the project root.

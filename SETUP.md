# Budget Manager - Setup Guide

## Quick Start

### Option 1: Automated Setup (Recommended)

```bash
cd budget-manager
./scripts/setup.sh
```

This script will:
1. Check Node.js version
2. Install dependencies
3. Create `.env` file from template
4. Start PostgreSQL (if Docker is available)
5. Run database migrations
6. Seed test data
7. Generate Prisma Client

### Option 2: Manual Setup

```bash
# 1. Install dependencies
npm install

# 2. Setup environment variables
cp .env.example .env
# Edit .env file with your settings

# 3. Start PostgreSQL (with Docker)
docker-compose up -d

# 4. Run migrations
npx prisma migrate dev

# 5. Seed database
npx prisma db seed

# 6. Start development server
npm run dev
```

## Prerequisites

- **Node.js** 18+ ([Download](https://nodejs.org/))
- **PostgreSQL** 14+ (or use Docker)
- **Docker** (optional, for easy PostgreSQL setup)

## Environment Variables

Copy `.env.example` to `.env` and configure:

```bash
# Database
DATABASE_URL="postgresql://user:password@localhost:5432/budget_manager"

# NextAuth
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="<generate-with-openssl-rand-base64-32>"

# Optional: OAuth providers
GOOGLE_CLIENT_ID=""
GOOGLE_CLIENT_SECRET=""
```

### Generate NEXTAUTH_SECRET

```bash
openssl rand -base64 32
```

## Test Accounts

After seeding, you can login with:

| Email | Password | Role | Permissions |
|-------|----------|------|-------------|
| admin@example.com | admin123 | ADMIN | Full access |
| accountant@example.com | test123 | ACCOUNTANT | Financial management |
| leader@example.com | test123 | LEADER | Approve expenses |
| member@example.com | test123 | MEMBER | Submit expenses |
| viewer@example.com | test123 | VIEWER | Read-only access |

## Database Management

### Reset Database

To drop all data and re-seed:

```bash
./scripts/reset-db.sh
```

Or manually:

```bash
npx prisma migrate reset --force
```

### Open Prisma Studio

Visual database editor:

```bash
npx prisma studio
```

Opens at `http://localhost:5555`

### Backup Database

```bash
# Export data
pg_dump -U budget_user budget_manager > backup.sql

# Restore data
psql -U budget_user budget_manager < backup.sql
```

## Development

### Start Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

### Code Quality

```bash
# Lint
npm run lint

# Format with Prettier
npx prettier --write .

# Type check
npx tsc --noEmit
```

### Database Schema Changes

1. Edit `prisma/schema.prisma`
2. Create migration:
   ```bash
   npx prisma migrate dev --name <description>
   ```
3. Commit both schema and migration files

See `prisma/migrations/README.md` for detailed migration guide.

## Production Deployment

### 1. Database Setup

```bash
# Run migrations only (no seed data)
npx prisma migrate deploy
```

### 2. Build Application

```bash
npm run build
```

### 3. Start Production Server

```bash
npm start
```

### 4. Environment Variables

Ensure these are set in production:

- `DATABASE_URL` - Production database
- `NEXTAUTH_URL` - Your domain (e.g., https://budget.company.com)
- `NEXTAUTH_SECRET` - Strong secret key

## Docker Deployment

### Development with Docker Compose

```bash
docker-compose up -d
```

Services:
- PostgreSQL: `localhost:5432`
- Adminer (DB GUI): `http://localhost:8080`

### Production Docker Build

```dockerfile
# Build
docker build -t budget-manager .

# Run
docker run -p 3000:3000 \
  -e DATABASE_URL="..." \
  -e NEXTAUTH_URL="..." \
  -e NEXTAUTH_SECRET="..." \
  budget-manager
```

## Troubleshooting

### "Cannot connect to database"

1. Check PostgreSQL is running:
   ```bash
   docker ps  # If using Docker
   # or
   sudo systemctl status postgresql
   ```

2. Verify DATABASE_URL in `.env`
3. Test connection:
   ```bash
   npx prisma db pull
   ```

### "Migration failed"

1. Check migration status:
   ```bash
   npx prisma migrate status
   ```

2. Reset if needed:
   ```bash
   npx prisma migrate reset
   ```

### "Prisma Client not generated"

```bash
npx prisma generate
```

### Port 3000 already in use

Kill the process or use different port:

```bash
PORT=3001 npm run dev
```

## Project Structure

```
budget-manager/
├── prisma/
│   ├── schema.prisma      # Database schema
│   ├── seed.ts            # Test data
│   └── migrations/        # Migration history
├── src/
│   ├── app/               # Next.js pages
│   ├── components/        # React components
│   └── lib/               # Utilities
├── scripts/
│   ├── setup.sh           # Setup script
│   └── reset-db.sh        # Database reset script
├── .env                   # Environment variables (create from .env.example)
└── package.json
```

## Useful Commands

```bash
# Development
npm run dev              # Start dev server
npm run build            # Build for production
npm run start            # Start production server
npm run lint             # Run ESLint

# Database
npx prisma studio        # Open database GUI
npx prisma migrate dev   # Create and apply migration
npx prisma migrate reset # Reset database
npx prisma db seed       # Run seed script
npx prisma generate      # Generate Prisma Client

# Docker
docker-compose up -d     # Start services
docker-compose down      # Stop services
docker-compose logs -f   # View logs
```

## Getting Help

- [Prisma Documentation](https://www.prisma.io/docs)
- [Next.js Documentation](https://nextjs.org/docs)
- [NextAuth.js Documentation](https://next-auth.js.org)

## Sample Data

The seed script creates:
- **5 test users** with different roles
- **8 budget categories** (hierarchical structure)
- **22 budget allocations** for 2025
- **10 sample expense requests**
- **10 sample transactions**
- Approval records and audit logs

All amounts are in KRW (Korean Won).

## Next Steps

1. Run setup script: `./scripts/setup.sh`
2. Start dev server: `npm run dev`
3. Login with test account
4. Explore the application
5. Read the code documentation in `src/`

Happy coding! 🚀

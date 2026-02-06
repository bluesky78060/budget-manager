#!/bin/bash

echo "=========================================="
echo "Budget Manager - Setup Script"
echo "=========================================="
echo ""

# 1. Check Node.js version
echo "Checking Node.js version..."
NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt 18 ]; then
  echo "Error: Node.js 18 or higher is required"
  echo "Current version: $(node -v)"
  exit 1
fi
echo "Node.js version: $(node -v) ✓"
echo ""

# 2. Install dependencies
echo "Installing dependencies..."
npm install
if [ $? -ne 0 ]; then
  echo "Error: Failed to install dependencies"
  exit 1
fi
echo "Dependencies installed ✓"
echo ""

# 3. Check .env file
echo "Checking environment variables..."
if [ ! -f .env ]; then
  echo "Creating .env file from .env.example..."
  cp .env.example .env
  echo ""
  echo "=========================================="
  echo "IMPORTANT: Please update .env file with your settings:"
  echo "=========================================="
  echo "1. DATABASE_URL - PostgreSQL connection string"
  echo "2. NEXTAUTH_SECRET - Generate with: openssl rand -base64 32"
  echo "3. NEXTAUTH_URL - Your app URL (default: http://localhost:3000)"
  echo ""
  echo "Press Enter after updating .env file..."
  read
else
  echo ".env file exists ✓"
fi
echo ""

# 4. Check Docker (optional)
echo "Checking Docker..."
if command -v docker &> /dev/null; then
  echo "Docker found ✓"

  if [ -f docker-compose.yml ]; then
    echo ""
    read -p "Start PostgreSQL with Docker? (y/N) " -n 1 -r
    echo ""
    if [[ $REPLY =~ ^[Yy]$ ]]; then
      echo "Starting Docker containers..."
      docker-compose up -d
      echo "Waiting for PostgreSQL to be ready..."
      sleep 5
      echo "PostgreSQL started ✓"
    fi
  fi
else
  echo "Docker not found (optional) - Make sure PostgreSQL is running"
fi
echo ""

# 5. Run database migrations
echo "Running database migrations..."
npx prisma migrate dev
if [ $? -ne 0 ]; then
  echo "Error: Failed to run migrations"
  echo "Make sure PostgreSQL is running and DATABASE_URL is correct"
  exit 1
fi
echo "Migrations completed ✓"
echo ""

# 6. Seed database
echo "Seeding database with test data..."
npx prisma db seed
if [ $? -ne 0 ]; then
  echo "Warning: Failed to seed database"
  echo "You can run 'npx prisma db seed' manually later"
else
  echo "Database seeded ✓"
fi
echo ""

# 7. Generate Prisma Client
echo "Generating Prisma Client..."
npx prisma generate
echo "Prisma Client generated ✓"
echo ""

echo "=========================================="
echo "Setup Complete!"
echo "=========================================="
echo ""
echo "Test accounts:"
echo "- admin@example.com / admin123 (ADMIN)"
echo "- accountant@example.com / test123 (ACCOUNTANT)"
echo "- leader@example.com / test123 (LEADER)"
echo "- member@example.com / test123 (MEMBER)"
echo "- viewer@example.com / test123 (VIEWER)"
echo ""
echo "Commands:"
echo "- npm run dev          Start development server"
echo "- npm run build        Build for production"
echo "- npm run start        Start production server"
echo "- npx prisma studio    Open Prisma Studio (database GUI)"
echo ""
echo "Run 'npm run dev' to start the application!"
echo "=========================================="

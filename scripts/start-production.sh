#!/bin/bash
set -e

echo "🚀 Starting Budget Manager in production mode..."

# Function to check if database is ready
wait_for_db() {
  echo "⏳ Waiting for database to be ready..."
  until npx prisma db execute --stdin <<< "SELECT 1" > /dev/null 2>&1; do
    echo "   Database is unavailable - sleeping"
    sleep 2
  done
  echo "✅ Database is ready!"
}

# Wait for database
wait_for_db

# Run database migrations
echo "📦 Running database migrations..."
npx prisma migrate deploy

# Generate Prisma Client (if not already generated)
echo "🔧 Generating Prisma Client..."
npx prisma generate

# Start the application
echo "🎯 Starting Next.js application..."
exec node server.js

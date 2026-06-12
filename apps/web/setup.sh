#!/bin/bash
# ECO Web App - Setup Script
# This script helps you get started with the authentication system

echo "🚀 ECO Web App Authentication - Setup Script"
echo "=============================================="
echo ""

# Check if Docker is running
echo "1️⃣  Checking Docker Services..."
if docker-compose ps | grep -q "postgres"; then
    echo "✅ PostgreSQL is running"
else
    echo "❌ PostgreSQL is not running"
    echo "   Run: docker-compose up -d"
    exit 1
fi

# Check Node installation
echo ""
echo "2️⃣  Checking Node.js..."
if command -v node &> /dev/null; then
    NODE_VERSION=$(node -v)
    echo "✅ Node $NODE_VERSION installed"
else
    echo "❌ Node.js not found"
    exit 1
fi

# Check npm dependencies
echo ""
echo "3️⃣  Checking Dependencies..."
if [ -d "node_modules" ]; then
    echo "✅ Dependencies already installed"
else
    echo "⏳ Installing dependencies..."
    npm install
    echo "✅ Dependencies installed"
fi

# Check Prisma client
echo ""
echo "4️⃣  Generating Prisma Client..."
npx prisma generate
echo "✅ Prisma client generated"

# Run migrations
echo ""
echo "5️⃣  Running Database Migrations..."
npx prisma migrate dev --skip-generate
echo "✅ Migrations complete"

# Environment check
echo ""
echo "6️⃣  Checking Environment Configuration..."
if [ -f ".env.local" ]; then
    if grep -q "NEXTAUTH_SECRET" .env.local; then
        echo "✅ .env.local is configured"
    else
        echo "⚠️  .env.local exists but missing some values"
        echo "   Please add: NEXTAUTH_SECRET, GITHUB_ID, GITHUB_SECRET, GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET"
    fi
else
    echo "❌ .env.local not found"
    exit 1
fi

echo ""
echo "=============================================="
echo "✨ Setup Complete!"
echo ""
echo "Next steps:"
echo "1. Add OAuth credentials to .env.local"
echo "2. Run: npm run dev"
echo "3. Visit: http://localhost:3016"
echo ""
echo "Resources:"
echo "📖 QUICK_START.md - Quick setup guide"
echo "📖 AUTH_SETUP.md - Complete documentation"
echo "📖 IMPLEMENTATION.md - What was implemented"
echo ""
echo "🎉 Ready to go!"

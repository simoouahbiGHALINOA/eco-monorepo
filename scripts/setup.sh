#!/bin/bash
# setup.sh: Initialize local development environment

echo "🚀 Initializing ECO local development environment..."

# Install dependencies
if [ -f "package.json" ]; then
    echo "📦 Installing Node.js dependencies..."
    npm install
fi

# Setup Docker Compose
if [ -f "docker-compose.yml" ]; then
    echo "🐳 Starting infrastructure services..."
    docker-compose up -d
fi

# Run database migrations (placeholder)
echo "🗄️ Running database migrations..."
# docker-compose exec db-service npm run migrate

echo "✅ Local environment setup complete!"

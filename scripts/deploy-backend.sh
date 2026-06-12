#!/bin/bash

# ECO Backend Deployment Helper Script
# This script generates an .env template and provides a deployment checklist.

echo "------------------------------------------------------------------"
echo "🚀 ECO Backend Deployment Helper"
echo "------------------------------------------------------------------"

# 1. Environment Variable Generator
generate_env() {
    echo "Generating .env.template based on architecture..."
    cat <<EOF > .env.template
# --- Database Layer ---
DB_USER=postgres
DB_PASSWORD=$(openssl rand -hex 12)
DB_NAME=eco_db
POSTGRES_URL=postgresql://\${DB_USER}:\${DB_PASSWORD}@localhost:5432/\${DB_NAME}

MONGO_USER=admin
MONGO_PASSWORD=$(openssl rand -hex 12)
MONGO_URL=mongodb://\${MONGO_USER}:\${MONGO_PASSWORD}@localhost:27017

REDIS_URL=redis://localhost:6379

# --- AI & Analytics Layer ---
QDRANT_URL=http://localhost:6333
CLICKHOUSE_URL=http://localhost:8123

# --- Event Backbone ---
NATS_URL=nats://localhost:4222

# --- Observability ---
OTEL_EXPORTER_OTLP_ENDPOINT=http://localhost:4317

# --- Service Specifics ---
STRIPE_SECRET_KEY=sk_test_your_key_here
STRIPE_WEBHOOK_SECRET=whsec_your_secret_here
CLIENT_URL=http://localhost:3000

# --- Global ---
NODE_ENV=production
EOF
    echo "✅ .env.template created. Please customize it for your production environment."
}

# 2. Deployment Checklist
print_checklist() {
    echo ""
    echo "📋 DEPLOYMENT CHECKLIST:"
    echo "[ ] Create Oracle Cloud / Render / Railway account"
    echo "[ ] Configure Firewall/Security Groups (Open ports 80, 443, 4222, 5432, 6333)"
    echo "[ ] Install Docker and Docker Compose on the target VM"
    echo "[ ] Copy the current project to the server"
    echo "[ ] Create .env file based on .env.template"
    echo "[ ] Run 'docker-compose up -d' starting with the core infrastructure"
    echo "[ ] Verify NATS JetStream is active"
    echo "[ ] Test Gateway health check: http://<server-ip>/health"
    echo ""
}

# Main Execution
generate_env
print_checklist

echo "------------------------------------------------------------------"
echo "Done! Refer to PROJECT_DOCUMENTATION/BACKEND_DEPLOYMENT_GUIDE.md for full details."
echo "------------------------------------------------------------------"

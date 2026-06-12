#!/bin/bash
# deploy-web.sh - Deploy only the web app to Vercel from the root context

echo "🚀 Deploying web app to Vercel..."

# Ensure we are in the root directory
cd "$(dirname "$0")/.."

# Run vercel deploy for the apps/web directory from the root
# Using --prod for production deployment
vercel deploy apps/web --prod

echo "✅ Web app deployment triggered!"

#!/bin/bash

# Master Deployment Script for ECO Project
# This script automates the preparation and deployment of the web app to Vercel

set -e # Stop on any error

echo "🚀 Starting deployment process..."

# Step 1: Install Dependencies
echo "Step 1/5: Installing dependencies..."
bun install

# Step 2: Generate Prisma Client
echo "Step 2/5: Generating Prisma Client..."
bun run generate

# Step 3: Build Project
echo "Step 3/5: Building project (web)..."
bun run build:web

# Step 4: Prebuilt Deployment
echo "Step 4/5: Deploying to Vercel (prebuilt)..."
cd apps/web
vercel deploy --prebuilt --prod

# Step 5: Cleanup/Return
echo "Step 5/5: Returning to root directory..."
cd ../..

echo "✅ Deployment completed successfully!"

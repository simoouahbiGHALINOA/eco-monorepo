# Master Deployment Script for ECO Project
# This script automates the preparation and deployment of the web app to Vercel

$ErrorActionPreference = "Stop"

Write-Host "`n" + "*" * 60 -ForegroundColor Magenta
Write-Host "⚠️  CRITICAL VERCEL CONFIGURATION CHECK" -ForegroundColor Red -Bold
Write-Host "Vercel often ignores the root vercel.json if the 'Root Directory' is set" -ForegroundColor White
Write-Host "incorrectly in the Project Settings dashboard." -ForegroundColor White
Write-Host "`n1. Go to Vercel Dashboard -> Project Settings -> General" -ForegroundColor White
Write-Host "2. Ensure 'Root Directory' is EMPTY (default) or set to the actual project root." -ForegroundColor White
Write-Host "3. If it is set to 'apps/web', the root vercel.json will be IGNORED." -ForegroundColor White
Write-Host "4. Ensure 'Install Command' in the dashboard is NOT overridden manually" -ForegroundColor White
Write-Host "   unless it is explicitly set to 'bun install'." -ForegroundColor White
Write-Host ("*" * 60) + "`n" -ForegroundColor Magenta

Read-Host "Press Enter to continue deployment if the Root Directory is correct..."

Write-Host "🚀 Starting deployment process..." -ForegroundColor Cyan

# Step 1: Install Dependencies
Write-Host "Step 1/5: Installing dependencies..." -ForegroundColor Yellow
bun install

# Step 2: Generate Prisma Client
Write-Host "Step 2/5: Generating Prisma Client..." -ForegroundColor Yellow
bun run generate

# Step 3: Build Project
Write-Host "Step 3/5: Building project (web)..." -ForegroundColor Yellow
bun run build:web

# Step 4: Prebuilt Deployment
Write-Host "Step 4/5: Deploying to Vercel (prebuilt)..." -ForegroundColor Yellow
Push-Location apps/web
# We use --prod to ensure it goes to production
vercel deploy --prebuilt --prod
Pop-Location

Write-Host "✅ Deployment completed successfully!" -ForegroundColor Green

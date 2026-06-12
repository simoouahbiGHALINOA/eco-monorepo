# Final Verification Script for Vercel Root Deployment
# This script ensures that Vercel treats C:\ECO as the project root and uses Bun

$rootPath = "C:\ECO"
$currentPath = Get-Location

Write-Host "--- Step 1: Verifying Working Directory ---" -ForegroundColor Cyan
if ($currentPath.Path -ne $rootPath) {
    Write-Error "Script must be run from $rootPath. Current path: $currentPath"
    exit 1
}
Write-Host "Working directory is correct: $rootPath" -ForegroundColor Green

Write-Host "`n--- Step 2: Synchronizing Project Settings (vercel pull) ---" -ForegroundColor Cyan
vercel pull --yes
if ($LASTEXITCODE -ne 0) {
    Write-Error "vercel pull failed. Ensure you are logged in and linked to the project."
    exit 1
}
Write-Host "Project settings synchronized successfully." -ForegroundColor Green

Write-Host "`n--- Step 3: Testing Vercel Build ---" -ForegroundColor Cyan
# Run vercel build and capture output
$buildOutput = vercel build 2>&1 | Out-String

Write-Host "`nBuild Output Summary:" -ForegroundColor Gray
Write-Host $buildOutput

if ($buildOutput -match "bun install") {
    Write-Host "`nSUCCESS: Vercel is correctly using Bun for the installation phase!" -ForegroundColor Green
} elseif ($buildOutput -match "npm install") {
    Write-Host "`nFAILURE: Vercel is still defaulting to NPM." -ForegroundColor Red
    
    Write-Host "`n--- Step 4: Diagnostic Report ---" -ForegroundColor Yellow
    Write-Host "Vercel is not treating the root folder as the project root or is ignoring vercel.json."
    Write-Host "Check the following in the Vercel Dashboard:"
    Write-Host "1. Project Settings -> General -> Root Directory (Should be empty or '.') "
    Write-Host "2. Project Settings -> General -> Build & Development Settings (Ensure Framework Preset is correct)"
    Write-Host "3. Ensure no per-app vercel.json files exist in subdirectories (e.g., apps/web/vercel.json)"
    
    # Check for lingering vercel.json files in apps
    $lingeringConfigs = Get-ChildItem -Path "apps" -Filter "vercel.json" -Recurse
    if ($lingeringConfigs) {
        Write-Host "`nWARNING: Found lingering vercel.json files which may override root settings:" -ForegroundColor Red
        $lingeringConfigs.FullName | ForEach-Object { Write-Host $_ }
    } else {
        Write-Host "`nNo conflicting vercel.json files found in apps directory." -ForegroundColor Green
    }
    
    exit 1
} else {
    Write-Host "`nUNKNOWN: Could not determine package manager from build output." -ForegroundColor Yellow
    exit 1
}

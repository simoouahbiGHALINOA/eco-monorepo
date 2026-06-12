# Vercel Force Deploy Script
# This script ensures deployment from the root directory to avoid interactive prompts that reset settings.

$expectedPath = "C:\ECO"
$currentPath = Get-Location

if ($currentPath.Path -ne $expectedPath) {
    Write-Error "Error: You must run this script from the root directory $expectedPath."
    Write-Host "Current path: $currentPath"
    exit 1
}

Write-Host "Root directory verified. Proceeding with forced deployment..." -ForegroundColor Cyan

# Check for VERCEL_TOKEN environment variable
$token = $env:VERCEL_TOKEN

if (-not $token) {
    Write-Warning "VERCEL_TOKEN environment variable is not set."
    Write-Host "To avoid interactive prompts and project setup flows, please set your token:"
    Write-Host "  $env:USERPROFILE\Documents\PowerShell\Microsoft.PowerShell_profile.ps1"
    Write-Host "  Add: `$env:VERCEL_TOKEN = 'your_token_here'"
    Write-Host "  Then restart your terminal."
    Write-Host "Alternatively, run: `$env:VERCEL_TOKEN = 'your_token_here' in the current session."
}

# Build the vercel command
# --yes: Skip confirmation prompts
# --prod: Deploy to production
# --token: Use the provided token for non-interactive auth
$vercelCmd = "vercel --yes --prod"
if ($token) {
    $vercelCmd += " --token $token"
}

Write-Host "Executing: $vercelCmd" -ForegroundColor Yellow
Invoke-Expression $vercelCmd

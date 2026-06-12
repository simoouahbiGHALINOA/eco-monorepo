#!/bin/bash

# deploy-all.sh - Deploy all apps in apps/ to Vercel

# 1. Check if Vercel CLI is installed
if ! command -v vercel &> /dev/null
then
    echo "Error: Vercel CLI is not installed. Please install it using 'npm install -g vercel'."
    exit 1
fi

echo "🚀 Starting deployment of all apps in apps/..."

# 2. Identify all subdirectories in apps/ that contain a package.json
# Using find to get directories containing package.json
apps=$(find apps -maxdepth 2 -name "package.json" -exec dirname {} \;)

if [ -z "$apps" ]; then
    echo "No apps with package.json found in apps/ directory."
    exit 0
fi

for app_path in $apps; do
    # Get the app name from the path
    app_name=$(basename "$app_path")
    
    echo "--------------------------------------------------"
    echo "📦 Deploying app: $app_name"
    echo "📂 Path: $app_path"
    echo "--------------------------------------------------"
    
    # 3. Navigate into the directory and run vercel --prod --yes
    # We use a subshell ( ) to avoid having to cd back to root
    (
        cd "$app_path" || { echo "Failed to enter directory $app_path"; exit 1; }
        vercel --prod --yes
    )
    
    if [ $? -eq 0 ]; then
        echo "✅ Successfully deployed $app_name"
    else
        echo "❌ Failed to deploy $app_name"
    fi
    echo ""
done

echo "🎉 All deployments completed!"

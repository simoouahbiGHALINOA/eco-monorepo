#!/bin/bash
# deploy.sh: Trigger deployments to different environments

ENV=$1
if [ -z "$ENV" ]; then
    echo "Usage: ./deploy.sh [development|staging|production]"
    exit 1
fi

echo "🚢 Deploying to $ENV environment..."

# Example: Triggering ArgoCD sync or Helm upgrade
# kubectl apply -f infra/argocd/apps/$ENV/

echo "✅ Deployment to $ENV triggered successfully!"

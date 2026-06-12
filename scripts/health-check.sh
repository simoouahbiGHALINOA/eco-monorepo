#!/bin/bash
# health-check.sh: Verify status of microservices and databases

echo "🔍 Running health checks for ECO ecosystem..."

SERVICES=("postgres" "redis" "nats" "realtime-service")

for SERVICE in "${SERVICES[@]}"; do
    echo -n "Checking $SERVICE... "
    # Simple check if container is running
    if [ "$(docker ps -q -f name=$SERVICE)" ]; then
        echo "✅ HEALTHY"
    else
        echo "❌ UNHEALTHY"
    fi
done

echo "✅ Health check complete!"

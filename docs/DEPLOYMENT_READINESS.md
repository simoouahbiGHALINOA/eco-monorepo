# ECO Deployment Readiness

## Overview
This document captures the current infrastructure additions and the remaining dependencies required for a safe deployment.

## Created Infrastructure Assets
- `infra/docker/docker-compose.dev.yml`
- `infra/docker/docker-compose.prod.yml`
- `infra/docker/.env.template`
- `infra/docker/Dockerfile.*` for `api`, `auth`, `brain-api`, and `analytics-ingest`
- `infra/observability/*` for Prometheus, Grafana, Loki, and Tempo
- `infra/kubernetes/*` manifests for backend services and infrastructure
- `infra/helm/*` charts for services and infra
- `infra/terraform/*` skeleton for AWS-style networking, Kubernetes, databases, and monitoring
- `.github/workflows/*` build, test, docker, and deploy workflows

## Missing Environment Variables
The following variables are required but intentionally left as placeholders:
- `DB_PASSWORD`
- `DB_NAME`
- `DATABASE_URL`
- `JWT_SECRET`
- `REFRESH_TOKEN_SECRET`
- `STRIPE_SECRET_KEY`
- `STRIPE_WEBHOOK_SECRET`
- `CLIENT_URL`
- `KUBE_CONFIG_DATA`
- `REGISTRY` / `REGISTRY_USERNAME` / `REGISTRY_PASSWORD`

## Missing Secrets
The infrastructure assumes the following secrets will be provided externally:
- Postgres credentials
- Redis credentials (if Redis auth is enabled)
- Stripe API keys
- JWT and refresh token secrets
- Kubernetes cluster kubeconfig

## Missing Databases
The following database workloads are defined but may need initialization:
- PostgreSQL: `eco_db`
- ClickHouse: `eco_analytics`
- Redis: `redis://redis:6379`

## Missing Docker Assets
The following service Dockerfile assets were added for build convergence:
- `infra/docker/Dockerfile.api`
- `infra/docker/Dockerfile.auth`
- `infra/docker/Dockerfile.brain-api`
- `infra/docker/Dockerfile.analytics-ingest`

## Missing Kubernetes Assets
The generated manifests include:
- Namespace, ConfigMap, and Secret templates
- Deployments and Services for API, Auth, Brain API, Billing, Analytics Ingest, NATS, ClickHouse, Postgres, Redis
- Ingress and HPA templates

Areas still requiring operational confirmation:
- service health probes for Auth (TCP only)
- Analytics ingest service readiness/liveness semantics
- actual image repository names and registry credentials

## Missing Monitoring Assets
The observability stack is configured with:
- Prometheus scrape targets for gateway, API, Auth, Brain API, Billing, NATS, ClickHouse
- Grafana provisioning for Prometheus, Loki, and Tempo
- Loki and Tempo configuration for centralized logs and traces

Remaining work:
- confirm metrics endpoints for each service
- add exporters or application-level `/metrics` endpoints if required
- configure Grafana dashboards with production metrics

## Security Concerns
- secrets are currently templated and must be provided securely via environment or cluster secrets
- Dockerfiles install Bun at build time; image builds should be hardened further before production
- default ingress host and TLS secret names are placeholders and must be adjusted
- IAM roles in Terraform are skeletons and should be reviewed for least privilege

## Deployment Blockers
- `KUBE_CONFIG_DATA` and registry credentials are required for GitHub deployment workflow
- actual production image registry and image tags are not yet finalized
- the Postgres port mapping in local `.env` is `5433`, while standard container port is `5432`; this must be validated in runtime environment
- service metrics endpoints are assumed, but may need app instrumentation for Prometheus scraping

## Validation Checklist
- [ ] Inject real secrets into `.env` or Kubernetes Secret store
- [ ] Validate Docker image builds for `api`, `auth`, `brain-api`, and `analytics-ingest`
- [ ] Confirm Prometheus scraping paths on each monitored service
- [ ] Verify Helm chart values for image registry and resource sizing
- [ ] Validate Terraform provider configuration and AWS credentials before init
- [ ] Confirm ingress host and TLS certificate management

## Score
**Deployment Readiness Score: 63 / 100**

> This score reflects that the infrastructure scaffolding is in place, but secret management, precise service metrics, image publishing, and provider-specific Terraform configuration remain to be completed.

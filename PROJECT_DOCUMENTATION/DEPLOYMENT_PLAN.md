# 🚀 ECO Ecosystem Deployment Plan

This document provides a comprehensive guide for deploying the ECO ecosystem, spanning Vercel frontends and the OCI (Oracle Cloud Infrastructure) backend.

---

## 1. Vercel Frontends Deployment

All frontend applications are hosted on Vercel. Each application must be configured with the following environment variables to communicate with the OCI Backend Gateway.

### Environment Variable Table

| App Name | Vercel Project Name | Required Env Variables | Description |
| :--- | :--- | :--- | :--- |
| **Web** | `eco-web` | `NEXT_PUBLIC_API_URL` | URL of the OCI Gateway (e.g., `https://api.eco.com`) |
| **Dashboard** | `eco-dashboard` | `NEXT_PUBLIC_API_URL` | URL of the OCI Gateway |
| **Academy** | `eco-academy` | `NEXT_PUBLIC_API_URL` | URL of the OCI Gateway |
| **Analytics** | `eco-analytics` | `NEXT_PUBLIC_API_URL` | URL of the OCI Gateway |
| **Blog** | `eco-blog` | `NEXT_PUBLIC_API_URL` | URL of the OCI Gateway |
| **Chat** | `eco-chat` | `NEXT_PUBLIC_API_URL` | URL of the OCI Gateway |
| **Cloud** | `eco-cloud` | `NEXT_PUBLIC_API_URL` | URL of the OCI Gateway |
| **CMS** | `eco-cms` | `NEXT_PUBLIC_API_URL` | URL of the OCI Gateway |
| **Docs** | `eco-docs` | `NEXT_PUBLIC_API_URL` | URL of the OCI Gateway |
| **Gateway (Web)** | `eco-gateway-web` | `NEXT_PUBLIC_API_URL` | URL of the OCI Gateway |
| **Maps** | `eco-maps` | `NEXT_PUBLIC_API_URL` | URL of the OCI Gateway |
| **Marketplace** | `eco-marketplace` | `NEXT_PUBLIC_API_URL` | URL of the OCI Gateway |
| **News** | `eco-news` | `NEXT_PUBLIC_API_URL` | URL of the OCI Gateway |
| **Notifications** | `eco-notifications` | `NEXT_PUBLIC_API_URL` | URL of the OCI Gateway |
| **Realtime** | `eco-realtime` | `NEXT_PUBLIC_API_URL` | URL of the OCI Gateway |
| **Search Engine** | `eco-search` | `NEXT_PUBLIC_API_URL` | URL of the OCI Gateway |
| **Status** | `eco-status` | `NEXT_PUBLIC_API_URL` | URL of the OCI Gateway |
| **Streaming** | `eco-streaming` | `NEXT_PUBLIC_API_URL` | URL of the OCI Gateway |

---

## 2. Backend Deployment (OCI Ampere)

The backend is designed to run on **OCI Ampere (ARM64)** instances for optimal performance-to-cost ratio.

### Step 1: Instance Setup
1. **Create Instance**: Launch an Ampere A1 Compute instance (Ubuntu 22.04).
2. **Security List (Ingress Rules)**: Open the following ports in the OCI VCN Security List:
   - `80`, `443`: HTTP/HTTPS (Gateway)
   - `22`: SSH (Management)
   - `3000`: Grafana (Optional - restricted to admin IP)
   - `9090`: Prometheus (Optional - restricted to admin IP)

### Step 2: Install Docker & Tools
Connect via SSH and run:
```bash
# Install Docker
curl -fsSL https://get.docker.com -o get-docker.sh
sudo sh get-docker.sh
sudo usermod -aG docker $USER

# Install Docker Compose V2
sudo apt-get update
sudo apt-get install -y docker-compose-plugin

# Restart session to apply group changes
exit
```

### Step 3: Deployment
```bash
# Clone the repository
git clone <repo-url>
cd ECO

# Create .env file (See Section 3)
nano .env

# Start the ecosystem
docker compose up -d --build
```

---

## 3. Environment Variable Mapping

Create a `.env` file in the root directory. These variables are consumed by `docker-compose.yml` and passed to the respective services.

### Root `.env` File Requirements

| Variable Key | Correlating Docker Service | Description | Default/Example |
| :--- | :--- | :--- | :--- |
| `DB_USER` | `postgres` | Postgres username | `postgres` |
| `DB_PASSWORD` | `postgres` | Postgres password | `secure_password_123` |
| `DB_NAME` | `postgres` | Primary database name | `eco_db` |
| `MONGO_USER` | `mongodb` | MongoDB root username | `admin` |
| `MONGO_PASSWORD`| `mongodb` | MongoDB root password | `mongo_password_123` |
| `STRIPE_SECRET_KEY`| `billing-service` | Stripe API Secret Key | `sk_test_...` |
| `STRIPE_WEBHOOK_SECRET`| `billing-service` | Stripe Webhook Signing Secret | `whsec_...` |
| `CLIENT_URL` | `billing-service` | The main frontend URL for redirects | `https://web.eco.com` |

### Service Internal Mapping
The services use internal Docker DNS for communication:
- **Postgres**: `postgres:5432`
- **MongoDB**: `mongodb:27017`
- **Redis**: `redis:6379`
- **Qdrant**: `qdrant:6333`
- **NATS**: `nats:4222`
- **Jaeger**: `jaeger:4317` (OTLP)

---

## 4. Domain Strategy

To ensure a seamless transition between the Vercel frontends and the OCI backend, use a unified domain strategy.

### DNS Configuration
Assume the primary domain is `eco.com`.

1. **Frontend Subdomains (Vercel)**:
   - `web.eco.com` $\rightarrow$ Vercel Project `eco-web`
   - `dashboard.eco.com` $\rightarrow$ Vercel Project `eco-dashboard`
   - ...and so on for all 17 apps.

2. **API Gateway (OCI)**:
   - `api.eco.com` $\rightarrow$ A-Record pointing to the **OCI Ampere Public IP**.
   - Configure an SSL certificate (via Let's Encrypt/Certbot) on the OCI instance or use a Cloudflare Proxy.

### Request Flow
`User` $\rightarrow$ `web.eco.com` $\rightarrow$ `API Request` $\rightarrow$ `api.eco.com` $\rightarrow$ `OCI Gateway (Port 80/443)` $\rightarrow$ `Internal Microservices`.

### Routing Logic
The Gateway service handles the distribution of requests to the internal polyglot services based on path prefixes (e.g., `/api/v1/ai` $\rightarrow$ `ai-worker`, `/api/v1/billing` $\rightarrow$ `billing-service`).

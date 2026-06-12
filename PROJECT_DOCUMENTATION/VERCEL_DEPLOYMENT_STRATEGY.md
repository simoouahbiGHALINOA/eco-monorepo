# Vercel Deployment Strategy for ECO Monorepo

This document outlines the deployment strategy for 18+ Next.js applications within the ECO monorepo on the Vercel Free Tier.

## 1. Project Structure & Linking
Since the project is a monorepo, we will use Vercel's "Root Directory" feature to isolate each application.

- **Linking:** Connect the GitHub/GitLab/Bitbucket repository to Vercel 18 separate times (creating 18 distinct Vercel projects).
- **Root Directory Configuration:** For each project, navigate to `Project Settings > General` and set the **Root Directory** to the specific app path (e.g., `apps/gateway`, `apps/web`, `apps/academy`).
- **Build Command:** By setting the Root Directory, Vercel automatically executes commands within that directory. The build command should be:
  - `npm run build` or `bun run build` (depending on the runtime)
- **Install Command:** `npm install` or `bun install`.

## 2. Configuration Standardization
To eliminate inconsistencies and remove the need for complex `--filter` flags (which are used for root-level builds), each app will use a standardized `vercel.json`.

### Standardized `vercel.json` Template:
```json
{
  "version": 2,
  "framework": "nextjs",
  "regions": ["sfo1"],
  "cleanUrls": true
}
```
*Note: The `regions` field is set to `sfo1` (or nearest) to minimize latency. `cleanUrls` ensures trailing slashes are handled consistently.*

## 3. Domain Strategy
To maintain organization and a professional appearance on the free tier, the following naming convention will be used: `eco-[app-name].vercel.app`.

| Application | Vercel Subdomain | Purpose |
| :--- | :--- | :--- |
| Gateway | `eco-gateway.vercel.app` | API Entry Point / Visualizer |
| Web | `eco-web.vercel.app` | Main Landing / Portal |
| Academy | `eco-academy.vercel.app` | Learning Management |
| Dashboard | `eco-dashboard.vercel.app` | User Control Panel |
| Analytics | `eco-analytics.vercel.app` | Data Insights |
| ... | `eco-[name].vercel.app` | ... |

## 4. Environment Variable Management
To avoid redundancy and configuration errors, we categorize variables into **Global** and **App-Specific**.

### Global Variables (Shared)
These must be manually added to every project in the Vercel Dashboard:
- `API_GATEWAY_URL`: `https://eco-gateway.vercel.app`
- `DATABASE_URL`: (Shared connection string)
- `JWT_SECRET`: (Shared secret for authentication)

### App-Specific Variables
Only added to the relevant project:
- `ACADEMY_COURSE_API`: (Only for `eco-academy`)
- `NEWS_FEED_KEY`: (Only for `eco-news`)

**Recommendation:** Use a `.env.example` file in each app directory to document required variables for the deployment team.

## 5. Deployment Order (The "Core" Path)
To ensure a working demo quickly, deploy in this sequence:

1. **Phase 1: Infrastructure Core**
   - `gateway` $\rightarrow$ Critical for all other apps to communicate.
   - `auth` $\rightarrow$ Required for user sessions.
2. **Phase 2: User Experience**
   - `web` $\rightarrow$ The entry point for visitors.
   - `dashboard` $\rightarrow$ The core user interface.
3. **Phase 3: Feature Verticals**
   - `academy`, `analytics`, `marketplace` $\rightarrow$ High-value features.
4. **Phase 4: Support Services**
   - `docs`, `status`, `blog` $\rightarrow$ Documentation and health.

## 6. Cost Management (Free Tier Adherence)
To stay within the Vercel Free Tier (Hobby Plan) limits:

- **Build Minutes:** Avoid "Auto-deploy" on every branch. Configure Vercel to only deploy the `master` branch to prevent consuming build minutes on every small commit.
- **Serverless Functions:** Optimize `api/` routes to ensure they execute within the 10-second limit (Hobby tier limit).
- **Bandwidth:** Use Next.js `next/image` optimization carefully. Host heavy assets on an external CDN if bandwidth exceeds 100GB/month.
- **Project Limit:** While Vercel allows multiple projects per account, avoid creating "test" projects; use "Preview Deployments" for testing features.

# Railway Monorepo Deployment Strategy: Distributed Backend Services

This guide explains how to deploy multiple backend services from a single monorepo to Railway, ensuring each service is isolated while maintaining access to shared internal packages.

## 1. Deployment Strategy: The "Multi-Service, Single-Repo" Approach

To deploy a distributed architecture on Railway, you should create **multiple services within a single Railway Project**, all linked to the same GitHub repository.

### The Core Challenge: The Monorepo Dilemma
In a monorepo, services (e.g., `services/gateway`) depend on shared packages (e.g., `packages/database`). 
- If you set the **Root Directory** to `services/gateway`, Railway's build context is limited to that folder. The builder cannot "see" the `packages/` directory, causing dependency resolution to fail.
- If you keep the **Root Directory** at the root (`/`), Railway builds the entire repo. This is slower and can lead to "Failed to build image" errors if the Dockerfile is not optimized for a specific target.

### The Solution: Root Context with Target-Based Dockerfiles
The most robust strategy is to **keep the Root Directory at the root (`/`)** but use a specialized Dockerfile (`Dockerfile.railway`) that uses multi-stage builds to isolate each service.

---

## 2. Handling Shared Dependencies (`packages/`)

### Root Directory vs. Dockerfile.railway
| Approach | Root Directory Setting | Dockerfile Path | Outcome |
| :--- | :--- | :--- | :--- |
| **Isolated Folder** | `services/gateway` | `Dockerfile` | ❌ **Fails**. Cannot access `packages/`. |
| **Root Context** | `/` (Default) | `Dockerfile.railway` | ✅ **Success**. Accesses all packages, then isolates the service. |

**Trade-off Analysis:**
Using the Root Context increases the initial upload size to the builder, but it is the only way to ensure that internal monorepo dependencies (`packages/*`) are correctly installed via `bun install` or `npm install` at the root level.

---

## 3. Step-by-Step Setup Guide

Follow these steps to resolve "Failed to build image" errors and successfully deploy your services.

### Step 1: Add a New Service from the Repo
1. Open your Railway Project.
2. Click **+ New** $\rightarrow$ **GitHub Repo**.
3. Select the ECO repository.
4. Railway will create a new service. Repeat this process for every backend service (Gateway, Brain API, Billing, etc.).

### Step 2: Configure the Root Directory
1. Go to the **Settings** tab of the specific service.
2. Find the **General** section $\rightarrow$ **Root Directory**.
3. Ensure this is set to `/` (the root of the repository). 
   - *Crucial: Do NOT set this to `services/your-service` if you are using shared packages.*

### Step 3: Set the Dockerfile Path
1. In the **Settings** tab, find the **Build** section.
2. Change the **Dockerfile** path to: `Dockerfile.railway`.
3. Railway will now use the multi-stage Dockerfile. Because this Dockerfile contains multiple stages (e.g., `FROM base AS gateway`), Railway needs to know which stage to run.

### Step 4: Define the Service Target (Custom Build Command)
Since `Dockerfile.railway` has multiple targets, you must tell Railway which one to use.
1. In **Settings** $\rightarrow$ **Build**, look for the **Custom Build Command** or the Railway-specific target setting (if available in the UI).
2. If using a generic Dockerfile, Railway usually builds the final stage. To target a specific service, ensure your `Dockerfile.railway` is structured such that the target is clear, or use the `RAILWAY_DOCKERFILE_TARGET` environment variable if supported.
3. **Alternative:** If you prefer separate Dockerfiles per service, create `services/gateway/Dockerfile` that explicitly `COPY`es the root `package.json` and `packages/` folder (though this requires complex relative pathing).

### Step 5: Adding Necessary Environment Variables
Each service requires specific variables to communicate with the others.
1. Go to the **Variables** tab.
2. Add common variables:
   - `NATS_URL`: `nats://your-nats-service.railway.internal:4222`
   - `DATABASE_URL`: The connection string for your PostgreSQL service.
3. Add service-specific variables (e.g., `PORT` for the Gateway).

### Step 6: Verifying the Deployment
1. Check the **Deployments** tab.
2. Monitor the logs for the `bun run` command.
3. Verify the **Public Networking** URL is assigned to the Gateway service.
4. Use the Railway **Canvas** to ensure all services are connected to the same project network.

---

## Quick Troubleshooting Summary

| Error | Cause | Fix |
| :--- | :--- | :--- |
| `Cannot find module '@eco/database'` | Root Directory set to `services/x` | Set Root Directory to `/` |
| `Failed to build image` | Incorrect Dockerfile path | Set Dockerfile path to `Dockerfile.railway` |
| `Connection Refused` | Internal DNS mismatch | Use `service-name.railway.internal` for internal communication |

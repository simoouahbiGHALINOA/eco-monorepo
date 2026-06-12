# Guide: Setting Up Automatic Deployments via GitHub Integration

This guide provides a step-by-step walkthrough to enable automatic deployments for the ECO project. By connecting your GitHub repository to Vercel, every push to the `master` branch will automatically trigger a build and deployment.

## 1. Vercel Integration
To connect the `ADALIGO/ECO-SYS` repository to your Vercel project:

1. Log in to your [Vercel Dashboard](https://vercel.com/dashboard).
2. Select the project corresponding to the ECO web application.
3. Go to the **Settings** tab in the top navigation bar.
4. In the left sidebar, click on **Git**.
5. Under the **Connected Repository** section, if no repository is connected, click **Connect** or **Add New Repository**.
6. Search for and select the `ADALIGO/ECO-SYS` repository from your GitHub account.
7. Click **Connect**.

## 2. Configuration Review
During the import/connection process (or in the "Build & Development Settings" section of the Settings tab), ensure the following configurations are applied to match the monorepo structure:

- **Root Directory**: `./` (Keep as root)
- **Build Command**: `bun run build:web`
- **Output Directory**: `apps/web/.next`
- **Install Command**: `bun install` (Vercel should automatically detect Bun if configured, otherwise ensure the Bun runtime is enabled in your project settings).

*Note: These settings ensure Vercel knows exactly how to build the specific `web` application within the `apps/` directory.*

## 3. Environment Variables
For the application to function correctly after deployment, you must provide the database connection string:

1. Navigate to **Settings** $\rightarrow$ **Environment Variables**.
2. Add the following key: `DATABASE_URL`.
3. Paste your connection string as the value.
4. Ensure "Production", "Preview", and "Development" environments are all checked.
5. Click **Save**.

## 4. Verification
To confirm that automatic deployments are active:

1. Make a small change to a file in the `apps/web` directory and push it to the `master` branch of `ADALIGO/ECO-SYS`.
2. In the Vercel Dashboard, click on the **Deployments** tab.
3. You should see a new entry with a status of "Building" or "Ready" labeled with your most recent commit message.
4. Once the status turns to "Ready", click the deployment link to verify the changes are live.

## 5. Alternative: GitHub Actions
While Vercel's native Git integration is recommended for its simplicity and deep integration (e.g., Preview Deployments for Pull Requests), you can alternatively use **GitHub Actions**.

- **When to use Actions**: If you need a complex CI/CD pipeline (e.g., running heavy integration tests, security scans, or multi-cloud deployments) before triggering the Vercel build.
- **How it works**: You would create a `.github/workflows/deploy.yml` file and use the `vercel-action` to trigger deployments via the Vercel CLI.
- **Recommendation**: For most use cases, **stick to Vercel's native integration** as it provides the fastest setup and the most seamless developer experience.

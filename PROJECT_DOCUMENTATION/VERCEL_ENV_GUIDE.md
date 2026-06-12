# Vercel Environment Variables Guide for ECO Ecosystem

This guide lists the environment variables required to be configured in the Vercel dashboard for the ECO frontend applications to communicate correctly with the Railway-hosted backend.

## 🌐 Global Variables
These variables should be added to all frontend projects (Web, Dashboard, etc.) as they define the core connection points to the backend services.

| Key | Description | Expected Value Format |
| :--- | :--- | :--- |
| `NEXT_PUBLIC_API_URL` | The base URL for the backend API gateway. | `https://your-railway-backend-gateway.up.railway.app` |
| `NEXT_PUBLIC_SITE_URL` | The primary public URL of the ECO ecosystem. | `https://eco.ai` (or your custom domain) |

---

## 📦 App-Specific Variables

### Web Application (`apps/web`)
| Key | Description | Expected Value Format |
| :--- | :--- | :--- |
| `NEXTAUTH_SECRET` | Secret for NextAuth.js session encryption. | A long random string (e.g., `openssl rand -base64 32`) |
| `GITHUB_ID` | GitHub OAuth Client ID. | Your GitHub App Client ID |
| `GITHUB_SECRET` | GitHub OAuth Client Secret. | Your GitHub App Client Secret |
| `GOOGLE_CLIENT_ID` | Google OAuth Client ID. | Your Google Cloud Project Client ID |
| `GOOGLE_CLIENT_SECRET` | Google OAuth Client Secret. | Your Google Cloud Project Client Secret |

---

## 🚀 Configuration Instructions

1. Go to your **Vercel Dashboard**.
2. Select the project (e.g., `web`).
3. Navigate to **Settings** $\rightarrow$ **Environment Variables**.
4. Add the keys and values listed above.
5. **Redeploy** the application for the changes to take effect.

## ⚠️ Important Notes
- **`NEXT_PUBLIC_` Prefix**: Variables starting with `NEXT_PUBLIC_` are exposed to the browser. Ensure no sensitive secrets (like API keys or DB passwords) are prefixed this way.
- **Railway Domains**: Ensure the `NEXT_PUBLIC_API_URL` exactly matches the domain provided by Railway for your API/Gateway service.
- **CORS**: Ensure that the `ALLOWED_ORIGINS` environment variable in your Railway backend includes your Vercel deployment URLs.

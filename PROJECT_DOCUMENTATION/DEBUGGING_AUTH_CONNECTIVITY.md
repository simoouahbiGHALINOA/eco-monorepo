# Debugging Auth Connectivity & [CLIENT_FETCH_ERROR]

This guide provides a structured approach to diagnosing connectivity issues between the Frontend (Vercel), the API Gateway, and the Auth Service (Railway).

## 1. Using the Browser Network Tab
The Network tab is the most critical tool for diagnosing `[CLIENT_FETCH_ERROR]` because it reveals exactly where the request is going and why it failed.

### Step-by-Step Instructions:
1. **Open DevTools**: Press `F12` or `Right-Click` $\rightarrow$ `Inspect` $\rightarrow$ `Network` tab.
2. **Filter Requests**: In the filter box, type `auth` or `api` to isolate authentication and API calls.
3. **Trigger the Error**: Perform the action (e.g., Login) that causes the `[CLIENT_FETCH_ERROR]`.
4. **Analyze the Request**: Click on the failing request (usually highlighted in red) and check:
   - **Headers Tab**: Look at the **Request URL**. Is it pointing to Vercel (`.vercel.app`) or Railway (`.railway.app`)?
   - **Status Code**: Note the number (e.g., 404, 500, 403).
   - **Response Tab**: This often contains the actual error message sent by the server.

---

## 2. Interpreting Common Errors

| Error | What it means | Common Cause in ECO |
| :--- | :--- | :--- |
| **CORS Error** | The backend rejected the request origin. | The backend's allowed origins list does not include the Vercel URL. |
| **404 Not Found** | The URL path does not exist on that server. | Calling `/api/auth` on the Gateway instead of the Auth Service, or a missing route. |
| **500 Internal Server Error** | The backend crashed or encountered an unhandled exception. | Database connection failure or environment variable missing on Railway. |
| **Mixed Content** | Security block: `https` site calling `http` API. | Using `http://` in an environment variable while the site is hosted on HTTPS. |
| **Failed/Network Error** | Request never reached the server. | DNS issues, server is down, or incorrect URL. |

---

## 3. The "Two-Auth-Systems" Warning ⚠️
The ECO architecture uses two distinct authentication layers. Confusing them is the primary cause of connectivity errors.

### Vercel NextAuth (Serverless)
- **Purpose**: Session management, OAuth providers, and frontend-facing auth routes.
- **URL**: `https://your-web-app.vercel.app/api/auth/...`
- **Context**: Handled by the Next.js API routes within the web app.

### Railway Auth Service (Container)
- **Purpose**: User account management, password validation, and JWT issuance.
- **URL**: `https://api-gateway.up.railway.app/api/auth/...` (or directly to the Auth service).
- **Context**: A standalone Node.js/TypeScript service running in a container.

**Diagnostic Question**: If you see a 404, ask yourself: *"Am I expecting the Next.js server to handle this, or the Railway container?"*

---

## 4. Connectivity Checklist

Use this table to cross-reference your Environment Variables with the observed behavior in the Network tab.

| Observed Behavior | Likely Culprit | Check this Env Var | Expected Value |
| :--- | :--- | :--- | :--- |
| Request goes to Vercel $\rightarrow$ 404 | Wrong API route | `NEXTAUTH_URL` | Should be the Vercel domain. |
| Request goes to Railway $\rightarrow$ CORS | Backend config | `ALLOWED_ORIGINS` | Must include your `.vercel.app` domain. |
| Request goes to Railway $\rightarrow$ 500 | Service Crash | `DATABASE_URL` | Check Railway logs for DB connection errors. |
| Request goes to `http://...` $\rightarrow$ Blocked | Security violation | `NEXT_PUBLIC_API_URL` | Must start with `https://`. |
| Request times out / Failed | Wrong Host | `AUTH_SERVICE_URL` | Ensure the URL is the public Railway URL, not internal. |

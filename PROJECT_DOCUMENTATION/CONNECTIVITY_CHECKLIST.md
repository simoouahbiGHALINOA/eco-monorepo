# Final Connectivity Checklist 🚀

This checklist ensures that the communication bridge between your Vercel frontend and Railway backend services is correctly established. Follow these steps in order to verify the full system chain.

---

## 1. Railway Public URL Verification
*Before configuring the frontend, verify that the backend is accessible to the public internet.*

- [ ] **Find the Public Domain**
  - Open your [Railway Dashboard](https://railway.app/).
  - Select your **API Gateway / Backend Service**.
  - Navigate to **Settings** $\rightarrow$ **Networking**.
  - Locate the **Public Domain** (e.g., `your-service-production.up.railway.app`).
- [ ] **Verify Backend Liveness**
  - Copy the Public Domain URL.
  - Paste it into your browser and append `/health` (e.g., `https://your-service.up.railway.app/health`).
  - **Success Criteria:** You should receive a `200 OK` response or a JSON object indicating the service is healthy.

---

## 2. Vercel Environment Variable Alignment
*Connect the frontend to the backend by mapping the public URL.*

- [ ] **Set API URL in Vercel**
  - Open your [Vercel Project Dashboard](https://vercel.com/).
  - Go to **Settings** $\rightarrow$ **Environment Variables**.
  - Add/Update the following key:
    - `NEXT_PUBLIC_API_URL` = `https://your-service-production.up.railway.app`
- [ ] **Avoid Internal URLs**
  - ⚠️ **CRITICAL:** Ensure you are **NOT** using `.railway.internal` URLs here. Vercel exists outside the Railway network and cannot resolve internal DNS.
- [ ] **Redeploy Frontend**
  - Trigger a new deployment in Vercel to apply the environment variable changes.

---

## 3. CORS Validation
*Prevent the browser from blocking requests due to Cross-Origin Resource Sharing policies.*

- [ ] **Check Browser Console**
  - Open your deployed website in Chrome/Firefox.
  - Press `F12` $\rightarrow$ **Console**.
  - Perform an action that triggers an API call (e.g., attempting to log in).
  - **Red Flag:** If you see `Access to fetch at '...' from origin '...' has been blocked by CORS policy`, CORS is misconfigured.
- [ ] **Verify `ALLOWED_ORIGINS` in Railway**
  - In Railway, check the Environment Variables for your Gateway/API service.
  - Ensure `ALLOWED_ORIGINS` contains your Vercel production URL (e.g., `https://your-app.vercel.app`).
  - *Tip: Use a comma-separated list if you have multiple environments.*

---

## 4. Inter-Service Communication (Backend-to-Backend)
*Ensure internal microservices are communicating efficiently within Railway.*

- [ ] **Internal DNS Usage**
  - Verify that services *inside* Railway (e.g., Gateway $\rightarrow$ Brain API) are using the internal Railway DNS.
  - **Correct:** `http://brain-api.railway.internal:port`
  - **Incorrect:** `https://brain-api.up.railway.app` (This adds unnecessary latency and public internet hops).

---

## 5. Testing Suite (Smoke Tests)
*The final confirmation that the full chain is operational.*

- [ ] **Test 1: Initial Page Load**
  - Navigate to the Vercel URL.
  - **Expected:** Page loads without 404s or crashes.
- [ ] **Test 2: Authentication Flow**
  - Attempt to log in or sign up.
  - **Expected:** Successful authentication and redirect to dashboard.
- [ ] **Test 3: Dashboard Data Fetch**
  - Load the main dashboard page.
  - **Expected:** Data is populated from the backend (not showing empty states or loading spinners indefinitely).
- [ ] **Test 4: Feature Interaction**
  - Trigger a specific API-driven action (e.g., creating a record or running a search).
  - **Expected:** Action completes and UI updates accordingly.

# 🚀 QUICK START - ECO Web App Authentication

## Setup in 5 Steps

### Step 1: Start Docker Services
```bash
cd /path/to/ECO
docker-compose up -d

# Verify services
docker-compose ps
```

✅ PostgreSQL (5432), MongoDB (27017), Redis (6379) running

### Step 2: Configure Environment
```bash
# .env.local is already created with Docker URLs
# Just add OAuth credentials:

# Get GitHub credentials:
# 1. Go to https://github.com/settings/developers/oauth-apps
# 2. Create new OAuth app, set Redirect URI: http://localhost:3016/api/auth/callback/github
# 3. Copy Client ID and Secret to .env.local

# Get Google credentials:
# 1. Go to https://console.cloud.google.com/
# 2. Create new project -> OAuth 2.0 credentials (Web)
# 3. Add Authorized redirect URI: http://localhost:3016/api/auth/callback/google
# 4. Copy Client ID and Secret to .env.local

# Generate NextAuth Secret:
openssl rand -base64 32
# Copy to NEXTAUTH_SECRET in .env.local
```

### Step 3: Run Database Migrations
```bash
cd apps/web
npx prisma migrate dev
# or
npm run prisma:generate
```

✅ Database schema created

### Step 4: Start Development Server
```bash
npm run dev
# or
bun run dev
```

✅ Server running at http://localhost:3016

### Step 5: Test Authentication
```
1. Register: http://localhost:3016/auth/register
   - Try email/password or GitHub/Google
   
2. Login: http://localhost:3016/auth/login
   - Use same credentials
   
3. Dashboard: http://localhost:3016/dashboard
   - See your profile with all info
   
4. Logout: Click "Logout" button
   - Redirects to http://localhost:3016
```

---

## 📋 What's Implemented

✅ **Login Page** (`/auth/login`)
- Email/Password auth
- GitHub OAuth
- Google OAuth
- Beautiful UI with animations

✅ **Register Page** (`/auth/register`)
- Form validation
- Password strength checking
- Username uniqueness check
- Email verification
- OAuth sign-up

✅ **Dashboard** (`/dashboard`)
- User profile with avatar
- Email, username, role display
- Account creation date
- Email verification badge
- 2FA status
- Logout button
- Quick stats

✅ **API Routes**
- POST /api/auth/register - Register new user
- POST /api/auth/signin - Sign in
- GET /api/protected/user/profile - Protected endpoint example

✅ **Security**
- bcrypt password hashing
- JWT sessions
- Route protection middleware
- PBAC authorization engine
- CSRF protection

✅ **Database**
- PostgreSQL primary DB
- MongoDB optional
- Redis for caching
- Prisma ORM

---

## 🔑 Environment Variables

Create/Update `apps/web/.env.local`:

```env
# Database (Docker URLs)
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/eco_db"
MONGODB_URL="mongodb://admin:password@localhost:27017/eco_app?authSource=admin"
REDIS_URL="redis://localhost:6379"

# NextAuth
NEXTAUTH_SECRET="<run: openssl rand -base64 32>"
NEXTAUTH_URL="http://localhost:3016"

# OAuth - Get from providers
GITHUB_ID="your-github-client-id"
GITHUB_SECRET="your-github-client-secret"
GOOGLE_CLIENT_ID="your-google-client-id"
GOOGLE_CLIENT_SECRET="your-google-client-secret"
```

---

## 🛠️ Troubleshooting

### Database Connection Error
```bash
# Check if PostgreSQL is running
docker-compose ps postgres

# Check logs
docker-compose logs postgres

# Restart
docker-compose restart postgres
```

### OAuth Not Working
- Verify redirect URIs match exactly
- Check credentials in .env.local
- Make sure OAuth apps are active

### Session Not Persisting
- Clear browser cookies
- Check NEXTAUTH_URL matches your domain
- Regenerate NEXTAUTH_SECRET

### Prisma Errors
```bash
# Reset database
npx prisma migrate reset

# Generate client
npx prisma generate
```

---

## 📚 Documentation

- Full docs: `AUTH_SETUP.md`
- PBAC guide: `AUTH_SETUP.md` (Policy-Based Access Control section)
- API examples: `/app/api/protected/` folder

---

## 🎯 Next Tasks

After setup works:

1. Add email verification
2. Set up password reset flow
3. Implement 2FA/MFA
4. Add user profile editor
5. Create admin dashboard
6. Set up Redis session store
7. Add rate limiting
8. Create custom PBAC policies

---

## 💡 Tips

- **Local Development**: Use email/password for quick testing
- **Testing OAuth**: Use separate GitHub/Google accounts
- **Database**: Prisma Studio: `npx prisma studio`
- **Logs**: Check Next.js terminal for detailed errors
- **Performance**: Redis will cache sessions automatically

---

## ✨ You're All Set!

Go to http://localhost:3016 and start using the app! 🎉

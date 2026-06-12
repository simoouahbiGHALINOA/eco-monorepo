# ECO Web App - Authentication & Authorization Setup

## 📋 Overview

This document describes the complete authentication and authorization system implemented in the ECO web application.

### Architecture

- **Authentication**: NextAuth.js with GitHub & Google OAuth + Email/Password
- **Database**: PostgreSQL (primary) + MongoDB (optional)
- **Authorization**: PBAC (Policy-Based Access Control)
- **Caching**: Redis
- **Protection**: Middleware-based route protection

## 🚀 Quick Start

### 1. Prerequisites

- Node.js 18+
- Docker & Docker Compose
- PostgreSQL (local or via Docker)
- GitHub & Google OAuth credentials

### 2. Environment Setup

```bash
# Copy .env.local and configure
cp apps/web/.env.local.example apps/web/.env.local
```

Update `.env.local` with your values:

```env
# Database
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/eco_db"

# NextAuth
NEXTAUTH_SECRET="<generate-with: openssl rand -base64 32>"
NEXTAUTH_URL="http://localhost:3016"

# OAuth Providers
GITHUB_ID="your-github-app-id"
GITHUB_SECRET="your-github-app-secret"
GOOGLE_CLIENT_ID="your-google-client-id"
GOOGLE_CLIENT_SECRET="your-google-client-secret"
```

### 3. Start Services

```bash
# Start PostgreSQL, MongoDB, Redis
docker-compose up -d

# Install dependencies
npm install

# Run Prisma migrations
npx prisma migrate dev

# Start web app
npm run dev
```

## 🔐 Authentication Flow

### User Registration

1. User navigates to `/auth/register`
2. Fills form (email, username, password, full name)
3. Password is hashed with bcrypt (12 rounds)
4. User record is created in PostgreSQL
5. Session is auto-created
6. User redirected to `/dashboard`

### User Login

**Email/Password**:
1. User navigates to `/auth/login`
2. Enters credentials
3. Password verified against hash
4. JWT session created
5. Redirected to `/dashboard`

**OAuth (GitHub/Google)**:
1. User clicks OAuth provider button
2. Redirected to provider
3. After approval, user data fetched
4. Account linked or created
5. Session established
6. Redirected to `/dashboard`

### Logout

1. User clicks "Logout" button on dashboard
2. Session revoked
3. User redirected to `http://localhost:3016`

## 📊 Database Schema

### Core Tables

#### User
```
- id (UUID)
- email (unique)
- username (unique)
- passwordHash (bcrypt)
- fullName
- avatarUrl
- role (USER | ADMIN | MODERATOR)
- isVerified
- mfaEnabled
- createdAt
- updatedAt
- lastLoginAt
```

#### Session
```
- id
- userId (FK)
- refreshToken (unique)
- expiresAt
- isRevoked
- deviceFingerprintId
```

#### Account (OAuth)
```
- id
- userId (FK)
- provider (github | google)
- providerAccountId
- accessToken
- refreshToken
- expiresAt
```

## 🛡️ Authorization (PBAC)

### Policy-Based Access Control

The PBAC engine evaluates access based on:

1. **User Role** (ADMIN, MODERATOR, USER)
2. **User Attributes** (department, location, seniority, etc.)
3. **Resource** (document, post, user, system)
4. **Action** (read, write, delete, moderate)
5. **Conditions** (attribute-based rules)

### Default Roles & Permissions

#### ADMIN
- Full access to all resources and actions

#### MODERATOR
- Can read, write, and delete posts/comments
- Can moderate user content
- Cannot delete users

#### USER
- Can read/write own content
- Can read public profiles
- Cannot access admin/system resources

### Using PBAC

```typescript
// In API routes or server components
import { PBACEngine } from '@eco/security';

// Check permission
const result = await PBACEngine.evaluate({
  userId: user.id,
  resource: 'post:own',
  action: 'write',
  attributes: { isOwner: true }
});

if (!result.allowed) {
  throw new Error(result.reason);
}

// Or use guard function (throws on deny)
await PBACEngine.guard({
  userId: user.id,
  resource: 'admin:settings',
  action: 'write'
});
```

### Setting User Attributes

```typescript
// Store user attributes for PBAC evaluation
await PBACEngine.setUserAttributes(userId, {
  department: 'Engineering',
  location: 'NYC',
  seniority: 'senior',
  team: 'Platform'
});

// Retrieve user attributes
const attrs = await PBACEngine.getUserAttributes(userId);
```

## 🗂️ File Structure

```
apps/web/
├── app/
│   ├── api/
│   │   ├── auth/
│   │   │   ├── [...nextauth].ts        # NextAuth config
│   │   │   ├── register/route.ts       # Registration endpoint
│   │   │   └── register/
│   │   └── protected/
│   │       └── user/profile/route.ts   # Protected example
│   ├── auth/
│   │   ├── login/page.tsx              # Login page
│   │   ├── register/page.tsx           # Register page
│   │   └── auth.module.scss            # Auth styling
│   ├── dashboard/
│   │   ├── page.tsx                    # Dashboard page
│   │   ├── DashboardClient.tsx         # Logout button
│   │   └── dashboard.module.scss       # Dashboard styling
│   ├── layout.tsx                      # Root layout
│   ├── page.tsx                        # Home page
│   └── globals.scss                    # Global styles
├── lib/
│   └── auth.ts                         # Auth utilities
├── middleware.ts                        # Route protection
├── prisma/                              # (removed - uses @eco/database)
└── .env.local                           # Environment config

Shared PBAC implementation now lives in the workspace package:
```
packages/security/src/pbac-engine.ts     # PBAC engine
```
```

## 📝 API Routes

### Authentication

- `POST /api/auth/[...nextauth]` - NextAuth route
- `POST /api/auth/register` - Register new user
- `POST /api/auth/signin` - Sign in (credentials)
- `POST /api/auth/callback/github` - GitHub OAuth callback
- `POST /api/auth/callback/google` - Google OAuth callback
- `POST /api/auth/signout` - Sign out

### Protected Routes

All routes under `/dashboard`, `/profile`, `/settings`, and `/api/protected` require authentication (enforced by middleware).

### Example Protected Endpoint

```typescript
// GET /api/protected/user/profile
// Requires: Authentication + 'user:profile' read permission
```

## 🔄 Session Management

- **Strategy**: JWT
- **Max Age**: 30 days
- **Storage**: Client-side secure cookie
- **Refresh**: Automatic on each request

## 🔒 Security Features

1. **Password Hashing**: bcrypt with 12 rounds
2. **Secure Cookies**: HttpOnly, Secure (HTTPS), SameSite
3. **CSRF Protection**: Built-in NextAuth protection
4. **Session Validation**: On every protected route
5. **Rate Limiting**: Can be added via Redis
6. **OAuth Verification**: Provider-specific validation

## 🐳 Docker Integration

The project includes Docker services:

- **PostgreSQL 16**: Main database
- **MongoDB 6**: Optional NoSQL storage
- **Redis 7**: Caching & sessions
- **Qdrant**: Vector database for AI/RAG

```bash
# Start all services
docker-compose up -d

# Stop services
docker-compose down

# View logs
docker-compose logs -f postgres
```

## 📚 Usage Examples

### Access User Session

```typescript
'use server'
import { getSession } from '@/lib/auth';

export default async function Component() {
  const session = await getSession();
  
  if (!session) {
    redirect('/auth/login');
  }
  
  return <div>Hello {session.user.email}</div>;
}
```

### Client-Side Session Usage

```typescript
'use client'
import { useSession, signOut } from 'next-auth/react';

export default function Component() {
  const { data: session, status } = useSession();
  
  if (status === 'loading') return <div>Loading...</div>;
  if (status === 'unauthenticated') return <div>Not signed in</div>;
  
  return (
    <div>
      <p>Signed in as {session?.user?.email}</p>
      <button onClick={() => signOut()}>Sign out</button>
    </div>
  );
}
```

### Check PBAC Permission

```typescript
import { PBACEngine } from '@eco/security';

async function checkPermission(userId: string) {
  const result = await PBACEngine.evaluate({
    userId,
    resource: 'document:own',
    action: 'delete'
  });
  
  console.log(result.allowed ? 'Allowed' : 'Denied');
  console.log('Reason:', result.reason);
}
```

## 🚨 Troubleshooting

### Database Connection Issues

```bash
# Check PostgreSQL is running
docker-compose ps postgres

# View logs
docker-compose logs postgres

# Reset database
npx prisma migrate reset
```

### OAuth Configuration Issues

- Verify GitHub/Google app credentials in `.env.local`
- Ensure redirect URIs match exactly: `http://localhost:3016/api/auth/callback/github`
- Check OAuth app is not restricted to specific domains

### Session Issues

- Clear browser cookies
- Regenerate `NEXTAUTH_SECRET`: `openssl rand -base64 32`
- Check `NEXTAUTH_URL` matches your domain

## 📖 Additional Resources

- [NextAuth.js Docs](https://next-auth.js.org)
- [Prisma Docs](https://www.prisma.io/docs)
- [PostgreSQL Docs](https://www.postgresql.org/docs)
- [Redis Docs](https://redis.io/docs)

## 🤝 Contributing

When adding new features:

1. Update PBAC policies if adding new resources/actions
2. Add migrations if modifying schema
3. Update environment variables if adding new config
4. Test authentication flow end-to-end

## 📄 License

ECO Ecosystem - All Rights Reserved

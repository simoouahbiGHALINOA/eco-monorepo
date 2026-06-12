# 🌐 WEB APPLICATION - DETAILED DOCUMENTATION

<div align="center">

![Next.js](https://img.shields.io/badge/Next.js-000000?style=for-the-badge&logo=next.js&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=for-the-badge&logo=typescript&logoColor=white)
![Tailwind](https://img.shields.io/badge/Tailwind-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)
![React](https://img.shields.io/badge/React-61DAFB?style=for-the-badge&logo=react&logoColor=black)

# ⚡ NEXT.JS 14 ENTERPRISE APPLICATION

### 🚀 Main User-Facing Application • SSR/SSG/ISR • Edge Deployment Ready

<br/>

<img src="https://readme-typing-svg.herokuapp.com?font=Orbitron&weight=600&size=28&duration=3000&pause=800&color=06B6D4&center=true&vCenter=true&width=800&lines=Enterprise+Next.js+Application;Server-Side+Rendering;Edge+Runtime+Optimized;Full-Stack+Web+Platform" />

</div>

---

## 📑 TABLE OF CONTENTS

1. [Overview](#overview)
2. [Directory Structure](#directory-structure)
3. [Architecture](#architecture)
4. [Components](#components)
5. [Pages & Routing](#pages--routing)
6. [API Integration](#api-integration)
7. [Styling System](#styling-system)
8. [State Management](#state-management)
9. [Authentication](#authentication)
10. [Performance](#performance)
11. [Deployment](#deployment)
12. [Testing](#testing)
13. [Troubleshooting](#troubleshooting)

---

## 1. 🔍 OVERVIEW

<div align="center">

| 📋 Property | ⚡ Value |
|---|---|
| **Name** | `@eco/web` |
| **Port** | 3000 |
| **Framework** | Next.js 14+ (App Router) |
| **Language** | TypeScript 5+ |
| **Styling** | Tailwind CSS 3.4+ |
| **UI Library** | Lucide React |
| **State** | React Context + Hooks |
| **Runtime** | Node.js / Edge |

</div>

### 🎯 Purpose

The **Web Application** serves as the primary user-facing interface for the Hyperscale Global AI OS ecosystem. It provides:

- **Landing Pages**: Marketing and conversion pages
- **User Dashboard**: Personalized user experience
- **Application Hub**: Access to all ecosystem apps
- **Content Display**: Blogs, documentation, media
- **Authentication**: Login, registration, profile management
- **Real-time Features**: Notifications, live updates

### 🌟 Key Features

```typescript
// Core capabilities of the web application
const features = {
  // Rendering Strategies
  rendering: ['SSR', 'SSG', 'ISR', 'CSR'],
  
  // Performance
  performance: {
    imageOptimization: true,
    fontOptimization: true,
    codeSplitting: true,
    prefetching: true,
    caching: true,
  },
  
  // SEO
  seo: {
    metaTags: true,
    structuredData: true,
    sitemap: true,
    robots: true,
  },
  
  // UX
  userExperience: {
    responsive: true,
    darkMode: true,
    accessibility: true,
    animations: true,
  },
  
  // Integration
  integrations: {
    api: '@eco/api',
    auth: '@eco/auth',
    analytics: '@eco/analytics',
    ui: '@eco/ui',
  },
};
```

---

## 2. 📁 DIRECTORY STRUCTURE

<div align="center">

```text
apps/web/
├── 📄 public/                          # Static assets (publicly accessible)
│   ├── images/                         # Static images
│   │   ├── logo.svg                    # Application logo
│   │   ├── hero-bg.jpg                # Hero background
│   │   └── og-image.png               # Open Graph image
│   ├── fonts/                          # Custom fonts
│   │   ├── Inter-*.woff2              # Inter font weights
│   │   └── Orbitron-*.woff2           # Display font
│   ├── favicon.ico                     # Favicon
│   └── robots.txt                      # SEO robots config
│
├── 📂 src/                             # Application source code
│   ├── 📂 app/                        # Next.js App Router
│   │   ├── layout.tsx                  # Root layout
│   │   ├── page.tsx                    # Home page
│   │   ├── loading.tsx                 # Loading state
│   │   ├── error.tsx                   # Error boundary
│   │   ├── not-found.tsx              # 404 page
│   │   │
│   │   ├── (auth)/                    # Auth route group
│   │   │   ├── layout.tsx             # Auth layout
│   │   │   ├── login/page.tsx         # Login page
│   │   │   ├── register/page.tsx     # Registration page
│   │   │   ├── forgot-password/page.tsx
│   │   │   └── reset-password/page.tsx
│   │   │
│   │   ├── (dashboard)/              # Dashboard route group
│   │   │   ├── layout.tsx            # Dashboard layout
│   │   │   ├── page.tsx              # Dashboard home
│   │   │   ├── settings/page.tsx     # User settings
│   │   │   ├── profile/page.tsx      # Profile page
│   │   │   └── billing/page.tsx      # Billing page
│   │   │
│   │   ├── (apps)/                   # Apps route group
│   │   │   ├── chat/page.tsx         # Chat app
│   │   │   ├── ai/page.tsx          # AI app
│   │   │   ├── analytics/page.tsx   # Analytics app
│   │   │   └── [appSlug]/page.tsx   # Dynamic app pages
│   │   │
│   │   ├── docs/                     # Documentation
│   │   │   ├── layout.tsx
│   │   │   ├── page.tsx
│   │   │   └── [slug]/page.tsx
│   │   │
│   │   ├── blog/                     # Blog section
│   │   │   ├── page.tsx
│   │   │   └── [slug]/page.tsx
│   │   │
│   │   └── api/                      # API routes
│   │       ├── auth/[...nextauth]/route.ts
│   │       └── revalidate/route.ts
│   │
│   ├── 📂 components/                # React components
│   │   ├── 📂 ui/                   # Base UI components
│   │   │   ├── Button.tsx           # Button component
│   │   │   ├── Input.tsx            # Input component
│   │   │   ├── Card.tsx             # Card component
│   │   │   ├── Modal.tsx            # Modal component
│   │   │   ├── Dropdown.tsx         # Dropdown component
│   │   │   ├── Tabs.tsx             # Tabs component
│   │   │   ├── Badge.tsx            # Badge component
│   │   │   ├── Avatar.tsx           # Avatar component
│   │   │   ├── Tooltip.tsx          # Tooltip component
│   │   │   ├── Toast.tsx            # Toast notifications
│   │   │   └── Skeleton.tsx         # Loading skeleton
│   │   │
│   │   ├── 📂 layout/               # Layout components
│   │   │   ├── Header.tsx           # Site header
│   │   │   ├── Footer.tsx           # Site footer
│   │   │   ├── Sidebar.tsx          # Sidebar navigation
│   │   │   ├── Navbar.tsx           # Navigation bar
│   │   │   ├── Container.tsx       # Content container
│   │   │   └── PageWrapper.tsx      # Page wrapper
│   │   │
│   │   ├── 📂 features/              # Feature components
│   │   │   ├── Hero.tsx             # Hero section
│   │   │   ├── Features.tsx         # Features grid
│   │   │   ├── Pricing.tsx          # Pricing tables
│   │   │   ├── Testimonials.tsx     # Testimonials
│   │   │   ├── CTA.tsx              # Call to action
│   │   │   ├── BlogCard.tsx         # Blog card
│   │   │   ├── ProductCard.tsx      # Product card
│   │   │   └── TeamCard.tsx         # Team member card
│   │   │
│   │   ├── 📂 dashboard/             # Dashboard components
│   │   │   ├── StatsCard.tsx        # Statistics card
│   │   │   ├── Chart.tsx            # Chart component
│   │   │   ├── ActivityFeed.tsx     # Activity feed
│   │   │   ├── QuickActions.tsx     # Quick action buttons
│   │   │   └── NotificationCenter.tsx
│   │   │
│   │   ├── 📂 forms/                # Form components
│   │   │   ├── LoginForm.tsx        # Login form
│   │   │   ├── RegisterForm.tsx     # Registration form
│   │   │   ├── ContactForm.tsx      # Contact form
│   │   │   └── SearchForm.tsx      # Search form
│   │   │
│   │   └── 📂 providers/            # React providers
│   │       ├── ThemeProvider.tsx    # Theme context
│   │       ├── AuthProvider.tsx     # Auth context
│   │       └── QueryProvider.tsx    # React Query
│   │
│   ├── 📂 lib/                       # Utilities and helpers
│   │   ├── 📂 api/                  # API utilities
│   │   │   ├── client.ts            # API client
│   │   │   ├── endpoints.ts         # API endpoints
│   │   │   └── types.ts             # API types
│   │   │
│   │   ├── 📂 auth/                 # Auth utilities
│   │   │   ├── session.ts           # Session management
│   │   │   ├── tokens.ts            # Token handling
│   │   │   └── permissions.ts      # Permission checks
│   │   │
│   │   ├── 📂 utils/                # General utilities
│   │   │   ├── cn.ts               # Class name merging
│   │   │   ├── format.ts            # Date/number formatting
│   │   │   ├── validation.ts        # Validation helpers
│   │   │   └── constants.ts         # App constants
│   │   │
│   │   ├── 📂 hooks/                # Custom React hooks
│   │   │   ├── useAuth.ts           # Authentication hook
│   │   │   ├── useDebounce.ts       # Debounce hook
│   │   │   ├── useMediaQuery.ts     # Media query hook
│   │   │   ├── useLocalStorage.ts   # Local storage hook
│   │   │   └── useIntersection.ts   # Intersection observer
│   │   │
│   │   └── config.ts                # App configuration
│   │
│   ├── 📂 styles/                    # Styles
│   │   ├── globals.css              # Global styles
│   │   ├── tailwind.css             # Tailwind entry
│   │   └── animations.css           # Custom animations
│   │
│   ├── 📂 types/                     # TypeScript types
│   │   ├── next-auth.d.ts          # NextAuth types
│   │   ├── global.d.ts             # Global types
│   │   └── components.ts           # Component types
│   │
│   └── 📂 stores/                   # State stores
│       ├── userStore.ts             # User state
│       └── uiStore.ts              # UI state
│
├── 📄 next.config.js                # Next.js configuration
├── 📄 next.config.ts                # TypeScript config
├── 📄 tailwind.config.ts           # Tailwind configuration
├── 📄 postcss.config.js            # PostCSS config
├── 📄 tsconfig.json                # TypeScript config
├── 📄 package.json                 # Dependencies
├── 📄 .env.local                   # Environment (local)
├── 📄 .env.example                 # Environment template
├── 📄 .eslintrc.json               # ESLint config
├── 📄 jest.config.js               # Jest config
└── 📄 README.md                    # Documentation
```

</div>

---

## 3. 🏗️ ARCHITECTURE

<div align="center">

### Application Architecture

</div>

```mermaid
graph TD
    subgraph CLIENT ["👤 Client Layer"]
        USER["Browser / Mobile"]
        SSR["Server-Side Render"]
        CSR["Client-Side Render"]
    end
    
    subgraph FRAMEWORK ["⚡ Next.js Framework"]
        ROUTER["App Router"]
        LAYOUT["Layout System"]
        COMPONENTS["React Components"]
    end
    
    subgraph STATE ["💾 State Management"]
        CONTEXT["React Context"]
        HOOKS["Custom Hooks"]
        CACHE["React Query Cache"]
    end
    
    subgraph API ["📡 API Layer"]
        API_ROUTES["API Routes"]
        EXTERNAL_API["External APIs"]
    end
    
    USER --> ROUTER
    ROUTER --> LAYOUT
    LAYOUT --> COMPONENTS
    COMPONENTS --> CONTEXT
    COMPONENTS --> HOOKS
    COMPONENTS --> API_ROUTES
    API_ROUTES --> EXTERNAL_API
    CONTEXT --> CACHE
    HOOKS --> CACHE
```

### Data Flow

```mermaid
sequenceDiagram
    participant USER
    participant NEXT as Next.js App
    participant API as API Routes
    participant EXTERNAL as External APIs
    participant DB as Database
    
    USER->>NEXT: Page Request
    NEXT->>API: Fetch Data (SSR)
    API->>EXTERNAL: API Call
    EXTERNAL-->>API: Response
    API-->>NEXT: Processed Data
    NEXT-->>USER: Rendered Page
    
    USER->>NEXT: Client Action
    NEXT->>API: Client Fetch
    API->>DB: Query
    DB-->>API: Data
    API-->>NEXT: JSON Response
    NEXT-->>USER: UI Update
```

---

## 4. 🧩 COMPONENTS

<div align="center">

### Component Hierarchy

</div>

```typescript
// Component Architecture
interface ComponentArchitecture {
  // Base UI Components (Atomic)
  atoms: {
    Button: 'Primary interaction element';
    Input: 'Text input field';
    Badge: 'Status indicator';
    Avatar: 'User image';
    Icon: 'Lucide icon wrapper';
    Spinner: 'Loading indicator';
    Tooltip: 'Hover information';
  };
  
  // Molecular Components
  molecules: {
    FormField: 'Label + Input + Error';
    SearchBar: 'Input + Button + Suggestions';
    UserCard: 'Avatar + Name + Role';
    StatCard: 'Icon + Value + Label + Trend';
    NotificationItem: 'Icon + Message + Time';
  };
  
  // Organism Components
  organisms: {
    Header: 'Logo + Nav + Actions + Mobile Menu';
    Footer: 'Links + Copyright + Social';
    Sidebar: 'Navigation + Collapse + Active States';
    DashboardGrid: 'Stats + Charts + Activity';
    DataTable: 'Headers + Rows + Pagination + Sort';
  };
  
  // Template Components
  templates: {
    PageLayout: 'Header + Sidebar + Content + Footer';
    DashboardLayout: 'Sidebar + Header + Grid + Modals';
    AuthLayout: 'Centered Card + Background';
    BlogLayout: 'Hero + Content + Sidebar';
  };
}
```

### Base UI Components

<div align="center>

| Component | File | Props | Description |
|---|---|---|---|
| Button | `ui/Button.tsx` | variant, size, loading, disabled | Interactive button with multiple styles |
| Input | `ui/Input.tsx` | type, placeholder, error, icon | Form input with validation |
| Card | `ui/Card.tsx` | title, description, footer, hover | Content container |
| Modal | `ui/Modal.tsx` | open, onClose, title, children | Dialog overlay |
| Dropdown | `ui/Dropdown.tsx` | trigger, items, placement | Select menu |
| Tabs | `ui/Tabs.tsx` | defaultTab, tabs, onChange | Tab navigation |
| Badge | `ui/Badge.tsx` | variant, children | Status/category label |
| Avatar | `ui/Avatar.tsx` | src, alt, size, fallback | User image |
| Tooltip | `ui/Tooltip.tsx` | content, children, placement | Hover tooltip |
| Toast | `ui/Toast.tsx` | message, type, duration | Notification toast |

</div>

### Component Usage Examples

```tsx
// Button Component
import { Button } from '@/components/ui/Button';

export function DemoButton() {
  return (
    <div className="flex gap-4 flex-wrap">
      <Button variant="primary">Primary</Button>
      <Button variant="secondary">Secondary</Button>
      <Button variant="outline">Outline</Button>
      <Button variant="ghost">Ghost</Button>
      <Button variant="destructive">Destructive</Button>
      <Button size="sm">Small</Button>
      <Button size="md">Medium</Button>
      <Button size="lg">Large</Button>
      <Button loading>Loading</Button>
      <Button disabled>Disabled</Button>
      <Button leftIcon={<Plus />}>With Icon</Button>
      <Button rightIcon={<ArrowRight />}>With Icon</Button>
    </div>
  );
}

// Card Component
import { Card } from '@/components/ui/Card';

export function DemoCard() {
  return (
    <Card 
      title="Project Dashboard" 
      description="Overview of all projects"
      footer={
        <div className="flex justify-end gap-2">
          <Button variant="ghost">Cancel</Button>
          <Button variant="primary">Save</Button>
        </div>
      }
    >
      <div className="p-4">
        <p>Card content goes here...</p>
      </div>
    </Card>
  );
}

// Input Component
import { Input } from '@/components/ui/Input';

export function DemoInput() {
  return (
    <div className="space-y-4 max-w-md">
      <Input 
        label="Email" 
        type="email" 
        placeholder="Enter your email"
        error="Invalid email format"
      />
      <Input 
        label="Password" 
        type="password"
        icon={<Lock />}
        helper="Must be 8+ characters"
      />
    </div>
  );
}
```

---

## 5. 📄 PAGES & ROUTING

<div align="center">

### Next.js App Router Structure

</div>

### Route Groups

```typescript
// Route Group Architecture
const routeGroups = {
  // Public routes - No authentication required
  '(public)': {
    pages: ['/', '/about', '/pricing', '/contact', '/blog', '/docs'],
    layout: 'PublicLayout',
    middleware: 'none',
  },
  
  // Auth routes - Login/Register/Forgot Password
  '(auth)': {
    pages: ['/login', '/register', '/forgot-password', '/reset-password'],
    layout: 'AuthLayout',
    middleware: 'guest',
  },
  
  // Dashboard routes - Protected by authentication
  '(dashboard)': {
    pages: ['/dashboard', '/settings', '/profile', '/billing'],
    layout: 'DashboardLayout',
    middleware: 'auth',
  },
  
  // App routes - Individual ecosystem apps
  '(apps)': {
    pages: ['/apps/chat', '/apps/ai', '/apps/analytics', '/apps/[slug]'],
    layout: 'AppLayout',
    middleware: 'auth',
  },
};
```

### Page Examples

```tsx
// app/page.tsx - Landing Page
import { Hero } from '@/components/features/Hero';
import { Features } from '@/components/features/Features';
import { Pricing } from '@/components/features/Pricing';
import { Testimonials } from '@/components/features/Testimonials';
import { CTA } from '@/components/features/CTA';
import { Footer } from '@/components/layout/Footer';

export default function HomePage() {
  return (
    <main className="min-h-screen">
      <Navbar />
      <Hero />
      <Features />
      <Pricing />
      <Testimonials />
      <CTA />
      <Footer />
    </main>
  );
}

// app/(dashboard)/page.tsx - Dashboard Home
import { StatsCard } from '@/components/dashboard/StatsCard';
import { Chart } from '@/components/dashboard/Chart';
import { ActivityFeed } from '@/components/dashboard/ActivityFeed';
import { QuickActions } from '@/components/dashboard/QuickActions';

export default async function DashboardPage() {
  const stats = await fetchDashboardStats();
  const activities = await fetchRecentActivities();
  
  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-3xl font-bold">Dashboard</h1>
        <p className="text-muted">Welcome back! Here's your overview.</p>
      </header>
      
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <StatsCard 
          title="Total Users" 
          value={stats.users} 
          trend={stats.userTrend}
          icon={<Users />}
        />
        <StatsCard 
          title="Revenue" 
          value={stats.revenue} 
          trend={stats.revenueTrend}
          icon={<DollarSign />}
        />
        <StatsCard 
          title="Active Sessions" 
          value={stats.sessions}
          icon={<Activity />}
        />
        <StatsCard 
          title="System Health" 
          value={stats.health}
          trend={stats.healthTrend}
          icon={<Server />}
        />
      </div>
      
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <Chart data={stats.chartData} />
        </div>
        <div>
          <ActivityFeed activities={activities} />
        </div>
      </div>
      
      <QuickActions />
    </div>
  );
}

// app/(apps)/chat/page.tsx - Chat Application
'use client';

import { useState } from 'react';
import { ChatMessage } from '@/components/features/ChatMessage';
import { ChatInput } from '@/components/features/ChatInput';
import { ChatSidebar } from '@/components/features/ChatSidebar';

export default function ChatPage() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [selectedConversation, setSelectedConversation] = useState<string | null>(null);
  
  const sendMessage = async (content: string) => {
    const message = { id: crypto.randomUUID(), content, role: 'user', timestamp: new Date() };
    setMessages(prev => [...prev, message]);
    
    // Send to API
    const response = await fetch('/api/chat', {
      method: 'POST',
      body: JSON.stringify({ message, conversationId: selectedConversation }),
    });
    
    const data = await response.json();
    setMessages(prev => [...prev, data.message]);
  };
  
  return (
    <div className="flex h-[calc(100vh-4rem)]">
      <ChatSidebar 
        selected={selectedConversation}
        onSelect={setSelectedConversation}
      />
      <main className="flex-1 flex flex-col">
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.map(message => (
            <ChatMessage key={message.id} {...message} />
          ))}
        </div>
        <ChatInput onSend={sendMessage} />
      </main>
    </div>
  );
}
```

---

## 6. 📡 API INTEGRATION

<div align="center">

### API Client Architecture

</div>

```typescript
// lib/api/client.ts
import axios, { AxiosInstance, AxiosError } from 'axios';
import { getSession, refreshAccessToken } from '@/lib/auth/session';

// Create axios instance with defaults
const apiClient: AxiosInstance = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000/api',
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor - Add auth token
apiClient.interceptors.request.use(
  async (config) => {
    const session = await getSession();
    if (session?.accessToken) {
      config.headers.Authorization = `Bearer ${session.accessToken}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor - Handle errors and refresh
apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config;
    
    // Handle 401 - Token expired
    if (error.response?.status === 401 && originalRequest) {
      try {
        const newToken = await refreshAccessToken();
        originalRequest.headers.Authorization = `Bearer ${newToken}`;
        return apiClient(originalRequest);
      } catch (refreshError) {
        // Redirect to login
        window.location.href = '/login';
        return Promise.reject(refreshError);
      }
    }
    
    return Promise.reject(error);
  }
);

export default apiClient;
```

### API Endpoints

```typescript
// lib/api/endpoints.ts
export const API_ENDPOINTS = {
  // Auth
  auth: {
    login: '/auth/login',
    register: '/auth/register',
    logout: '/auth/logout',
    refresh: '/auth/refresh',
    forgotPassword: '/auth/forgot-password',
    resetPassword: '/auth/reset-password',
  },
  
  // Users
  users: {
    list: '/users',
    get: (id: string) => `/users/${id}`,
    create: '/users',
    update: (id: string) => `/users/${id}`,
    delete: (id: string) => `/users/${id}`,
    profile: '/users/profile',
  },
  
  // Dashboard
  dashboard: {
    stats: '/dashboard/stats',
    activities: '/dashboard/activities',
    charts: '/dashboard/charts',
  },
  
  // Chat
  chat: {
    conversations: '/chat/conversations',
    messages: (id: string) => `/chat/conversations/${id}/messages`,
    send: '/chat/send',
  },
  
  // AI
  ai: {
    models: '/ai/models',
    chat: '/ai/chat',
    embed: '/ai/embed',
  },
  
  // Analytics
  analytics: {
    events: '/analytics/events',
    metrics: '/analytics/metrics',
    reports: '/analytics/reports',
  },
} as const;
```

### API Usage Examples

```typescript
// lib/api/users.ts
import apiClient from './client';
import { API_ENDPOINTS } from './endpoints';
import type { User, CreateUserDTO, UpdateUserDTO } from '@/types';

export const userApi = {
  // Get all users (paginated)
  async getUsers(params?: PaginationParams) {
    const response = await apiClient.get<ApiResponse<PaginatedResponse<User>>>(
      API_ENDPOINTS.users.list,
      { params }
    );
    return response.data;
  },
  
  // Get single user
  async getUser(id: string) {
    const response = await apiClient.get<ApiResponse<User>>(
      API_ENDPOINTS.users.get(id)
    );
    return response.data;
  },
  
  // Create user
  async createUser(data: CreateUserDTO) {
    const response = await apiClient.post<ApiResponse<User>>(
      API_ENDPOINTS.users.create,
      data
    );
    return response.data;
  },
  
  // Update user
  async updateUser(id: string, data: UpdateUserDTO) {
    const response = await apiClient.patch<ApiResponse<User>>(
      API_ENDPOINTS.users.update(id),
      data
    );
    return response.data;
  },
  
  // Delete user
  async deleteUser(id: string) {
    const response = await apiClient.delete<ApiResponse<void>>(
      API_ENDPOINTS.users.delete(id)
    );
    return response.data;
  },
  
  // Get current user profile
  async getProfile() {
    const response = await apiClient.get<ApiResponse<User>>(
      API_ENDPOINTS.users.profile
    );
    return response.data;
  },
};
```

---

## 7. 🎨 STYLING SYSTEM

<div align="center">

### Tailwind CSS Configuration

</div>

### Configuration Files

```typescript
// tailwind.config.ts
import type { Config } from 'tailwindcss';

const config: Config = {
  // Content paths for Tailwind to scan
  content: [
    './src/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  
  // Theme configuration
  theme: {
    // Extend default theme
    extend: {
      // Colors
      colors: {
        // Primary colors
        primary: {
          50: '#f0f9ff',
          100: '#e0f2fe',
          200: '#bae6fd',
          300: '#7dd3fc',
          400: '#38bdf8',
          500: '#0ea5e9',
          600: '#0284c7',
          700: '#0369a1',
          800: '#075985',
          900: '#0c4a6e',
          950: '#082f49',
        },
        
        // Accent colors
        accent: {
          50: '#fdf4ff',
          100: '#fae8ff',
          200: '#f5d0fe',
          300: '#f0abfc',
          400: '#e879f9',
          500: '#d946ef',
          600: '#c026d3',
          700: '#a21caf',
          800: '#86198f',
          900: '#701a75',
          950: '#4a044e',
        },
        
        // Semantic colors
        success: '#10b981',
        warning: '#f59e0b',
        error: '#ef4444',
        info: '#3b82f6',
        
        // Neutral colors
        neutral: {
          50: '#fafafa',
          100: '#f5f5f5',
          200: '#e5e5e5',
          300: '#d4d4d4',
          400: '#a3a3a3',
          500: '#737373',
          600: '#525252',
          700: '#404040',
          800: '#262626',
          900: '#171717',
          950: '#0a0a0a',
        },
      },
      
      // Font families
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['Orbitron', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      
      // Spacing scale
      spacing: {
        '18': '4.5rem',
        '88': '22rem',
        '128': '32rem',
      },
      
      // Border radius
      borderRadius: {
        '4xl': '2rem',
      },
      
      // Animations
      animation: {
        'fade-in': 'fadeIn 0.5s ease-out',
        'slide-up': 'slideUp 0.5s ease-out',
        'slide-down': 'slideDown 0.3s ease-out',
        'pulse-slow': 'pulse 3s infinite',
        'spin-slow': 'spin 3s linear infinite',
      },
      
      // Keyframes
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { transform: 'translateY(20px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        slideDown: {
          '0%': { transform: 'translateY(-10px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
      },
      
      // Box shadows
      boxShadow: {
        'glow': '0 0 20px rgba(14, 165, 233, 0.3)',
        'glow-lg': '0 0 40px rgba(14, 165, 233, 0.5)',
      },
      
      // Background gradients
      backgroundImage: {
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
        'gradient-conic': 'conic-gradient(from 180deg at 50% 50%, var(--tw-gradient-stops))',
        'hero-gradient': 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      },
    },
  },
  
  // Plugins
  plugins: [
    require('@tailwindcss/forms'),
    require('@tailwindcss/typography'),
    require('tailwindcss-animate'),
  ],
};

export default config;
```

### CSS Variables

```css
/* styles/globals.css */
@tailwind base;
@tailwind components;
@tailwind utilities;

@layer base {
  :root {
    /* Color tokens */
    --color-primary: 210 100% 50%;
    --color-secondary: 270 65% 60%;
    --color-accent: 330 80% 60%;
    --color-background: 0 0% 100%;
    --color-foreground: 0 0% 10%;
    
    /* Border radius */
    --radius: 0.5rem;
    --radius-sm: 0.25rem;
    --radius-lg: 1rem;
    --radius-full: 9999px;
    
    /* Transitions */
    --transition-fast: 150ms ease;
    --transition-base: 200ms ease;
    --transition-slow: 300ms ease;
  }
  
  .dark {
    --color-background: 0 0% 10%;
    --color-foreground: 0 0% 95%;
  }
  
  /* Base styles */
  body {
    @apply bg-background text-foreground;
    font-feature-settings: "rlig" 1, "calt" 1;
  }
  
  /* Focus styles */
  *:focus-visible {
    @apply outline-none ring-2 ring-primary ring-offset-2;
  }
}

@layer components {
  /* Button styles */
  .btn {
    @apply inline-flex items-center justify-center gap-2 rounded-lg font-medium transition-colors;
    @apply focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2;
    @apply disabled:pointer-events-none disabled:opacity-50;
  }
  
  .btn-primary {
    @apply bg-primary text-white hover:bg-primary/90;
  }
  
  .btn-secondary {
    @apply bg-secondary text-white hover:bg-secondary/90;
  }
  
  .btn-outline {
    @apply border border-foreground/20 bg-transparent hover:bg-foreground/5;
  }
  
  /* Card styles */
  .card {
    @apply rounded-xl border bg-card text-card-foreground shadow-sm;
  }
  
  /* Input styles */
  .input {
    @apply flex h-10 w-full rounded-lg border bg-background px-3 py-2 text-sm;
    @apply file:border-0 file:bg-transparent file:text-sm file:font-medium;
    @apply placeholder:text-muted-foreground;
    @apply focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary;
    @apply disabled:cursor-not-allowed disabled:opacity-50;
  }
  
  /* Label styles */
  .label {
    @apply text-sm font-medium leading-none peer-disabled:cursor-not-allowed;
    @apply peer-disabled:opacity-70;
  }
}

@layer utilities {
  /* Container */
  .container-custom {
    @apply mx-auto max-w-7xl px-4 sm:px-6 lg:px-8;
  }
  
  /* Gradient text */
  .text-gradient {
    @apply bg-clip-text text-transparent bg-gradient-to-r from-primary to-accent;
  }
  
  /* Glass effect */
  .glass {
    @apply bg-white/10 backdrop-blur-lg border border-white/20;
  }
}
```

---

## 8. 💾 STATE MANAGEMENT

<div align="center">

### React Context + Custom Hooks

</div>

### Authentication Context

```typescript
// components/providers/AuthProvider.tsx
'use client';

import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import type { User, Session } from 'next-auth';

interface AuthContextType {
  user: User | null;
  session: Session | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (credentials: LoginCredentials) => Promise<void>;
  logout: () => Promise<void>;
  updateUser: (data: Partial<User>) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Check for existing session on mount
    checkSession();
  }, []);

  const checkSession = async () => {
    try {
      const response = await fetch('/api/auth/session');
      const data = await response.json();
      
      if (data.user) {
        setUser(data.user);
        setSession(data);
      }
    } catch (error) {
      console.error('Session check failed:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const login = async (credentials: LoginCredentials) => {
    setIsLoading(true);
    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(credentials),
      });
      
      if (!response.ok) {
        throw new Error('Login failed');
      }
      
      const data = await response.json();
      setUser(data.user);
      setSession(data.session);
      
      // Redirect to dashboard
      window.location.href = '/dashboard';
    } catch (error) {
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async () => {
    setIsLoading(true);
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
      setUser(null);
      setSession(null);
      window.location.href = '/login';
    } catch (error) {
      console.error('Logout failed:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const updateUser = async (data: Partial<User>) => {
    const response = await fetch('/api/users/profile', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    
    if (response.ok) {
      const updatedUser = await response.json();
      setUser(updatedUser);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        session,
        isLoading,
        isAuthenticated: !!user,
        login,
        logout,
        updateUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

// Custom hook for using auth context
export function useAuth() {
  const context = useContext(AuthContext);
  
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  
  return context;
}
```

### Custom Hooks

```typescript
// lib/hooks/useDebounce.ts
export function useDebounce<T>(value: T, delay: number = 500): T {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);

  return debouncedValue;
}

// lib/hooks/useLocalStorage.ts
export function useLocalStorage<T>(
  key: string,
  initialValue: T
): [T, (value: T | ((val: T) => T)) => void] {
  const [storedValue, setStoredValue] = useState<T>(() => {
    if (typeof window === 'undefined') return initialValue;
    
    try {
      const item = window.localStorage.getItem(key);
      return item ? JSON.parse(item) : initialValue;
    } catch (error) {
      return initialValue;
    }
  });

  const setValue = (value: T | ((val: T) => T)) => {
    try {
      const valueToStore = value instanceof Function ? value(storedValue) : value;
      setStoredValue(valueToStore);
      
      if (typeof window !== 'undefined') {
        window.localStorage.setItem(key, JSON.stringify(valueToStore));
      }
    } catch (error) {
      console.error('Error setting localStorage:', error);
    }
  };

  return [storedValue, setValue];
}

// lib/hooks/useMediaQuery.ts
export function useMediaQuery(query: string): boolean {
  const [matches, setMatches] = useState(false);

  useEffect(() => {
    const media = window.matchMedia(query);
    
    if (media.matches !== matches) {
      setMatches(media.matches);
    }

    const listener = () => setMatches(media.matches);
    media.addEventListener('change', listener);
    
    return () => media.removeEventListener('change', listener);
  }, [matches, query]);

  return matches;
}

// lib/hooks/useIntersection.ts
export function useIntersection(
  elementRef: RefObject<Element>,
  options?: IntersectionObserverInit
): boolean {
  const [isIntersecting, setIsIntersecting] = useState(false);

  useEffect(() => {
    const element = elementRef.current;
    if (!element) return;

    const observer = new IntersectionObserver(([entry]) => {
      setIsIntersecting(entry.isIntersecting);
    }, options);

    observer.observe(element);
    
    return () => observer.disconnect();
  }, [elementRef, options]);

  return isIntersecting;
}
```

---

## 9. 🔐 AUTHENTICATION

<div align="center">

### NextAuth.js Integration

</div>

```typescript
// lib/auth/options.ts
import type { NextAuthOptions } from 'next-auth';
import CredentialsProvider from 'next-auth/providers/credentials';
import GoogleProvider from 'next-auth/providers/google';
import GitHubProvider from 'next-auth/providers/github';
import { userApi } from '@/lib/api/users';

export const authOptions: NextAuthOptions = {
  // Configure providers
  providers: [
    // Credentials provider (email/password)
    CredentialsProvider({
      name: 'Credentials',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          return null;
        }

        try {
          const response = await userApi.login({
            email: credentials.email,
            password: credentials.password,
          });

          if (response.user) {
            return {
              id: response.user.id,
              email: response.user.email,
              name: response.user.name,
              image: response.user.image,
              role: response.user.role,
            };
          }
        } catch (error) {
          console.error('Auth error:', error);
        }

        return null;
      },
    }),

    // OAuth providers
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    }),

    GitHubProvider({
      clientId: process.env.GITHUB_CLIENT_ID!,
      clientSecret: process.env.GITHUB_CLIENT_SECRET!,
    }),
  ],

  // Callbacks for JWT and session
  callbacks: {
    async jwt({ token, user, account }) {
      if (user) {
        token.id = user.id;
        token.role = (user as any).role;
      }
      
      // Handle OAuth sign-in
      if (account?.provider === 'google' || account?.provider === 'github') {
        token.accessToken = account.access_token;
      }
      
      return token;
    },

    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string;
        session.user.role = token.role as string;
      }
      return session;
    },
  },

  // Pages configuration
  pages: {
    signIn: '/login',
    signOut: '/logout',
    error: '/login',
    verifyRequest: '/verify-email',
  },

  // Session configuration
  session: {
    strategy: 'jwt',
    maxAge: 30 * 24 * 60 * 60, // 30 days
  },

  // Security
  secret: process.env.NEXTAUTH_SECRET,
  useSecureCookies: process.env.NODE_ENV === 'production',
};
```

### Middleware for Route Protection

```typescript
// middleware.ts
import { withAuth } from 'next-auth/middleware';
import { NextResponse } from 'next/server';

export default withAuth(
  function middleware(req) {
    const token = req.nextauth.token;
    const path = req.nextUrl.pathname;

    // Admin-only routes
    if (path.startsWith('/admin') && token?.role !== 'admin') {
      return NextResponse.redirect(new URL('/dashboard', req.url));
    }

    // Redirect authenticated users away from auth pages
    if (path.startsWith('/login') || path.startsWith('/register')) {
      if (token) {
        return NextResponse.redirect(new URL('/dashboard', req.url));
      }
    }

    return NextResponse.next();
  },
  {
    callbacks: {
      authorized: ({ token, req }) => {
        const path = req.nextUrl.pathname;
        
        // Public paths
        const publicPaths = ['/', '/login', '/register', '/about', '/pricing'];
        if (publicPaths.some(p => path.startsWith(p))) {
          return true;
        }

        // Protected paths require auth
        const protectedPaths = ['/dashboard', '/settings', '/profile'];
        if (protectedPaths.some(p => path.startsWith(p))) {
          return !!token;
        }

        return true;
      },
    },
  }
);

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico).*)'],
};
```

---

## 10. ⚡ PERFORMANCE

<div align="center">

### Optimization Techniques

</div>

```typescript
// next.config.js
/** @type {import('next').NextConfig} */
const nextConfig = {
  // React strict mode for development
  reactStrictMode: true,
  
  // Image optimization
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: 'images.unsplash.com' },
      { protocol: 'https', hostname: 'picsum.photos' },
    ],
    formats: ['image/avif', 'image/webp'],
    deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
  },
  
  // Compress responses
  compress: true,
  
  // Powered by header
  poweredByHeader: false,
  
  // Headers
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-DNS-Prefetch-Control', value: 'on' },
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'origin-when-cross-origin' },
        ],
      },
    ];
  },
  
  // Redirects
  async redirects() {
    return [
      { source: '/home', destination: '/', permanent: true },
      { source: '/blog/:slug', destination: '/posts/:slug', permanent: true },
    ];
  },
  
  // Rewrites
  async rewrites() {
    return [
      {
        source: '/api/proxy/:path*',
        destination: 'https://api.example.com/:path*',
      },
    ];
  },
  
  // Webpack configuration
  webpack: (config, { isServer }) => {
    // Optimize bundles
    if (!isServer) {
      config.optimization.splitChunks = {
        chunks: 'all',
        cacheGroups: {
          default: false,
          vendors: false,
          commons: {
            name: 'commons',
            chunks: 'all',
            minChunks: 2,
          },
          lib: {
            test: /[a-zA-Z][a-zA-Z0-9@_-]*/,
            name: 'vendors',
            priority: 10,
          },
        },
      };
    }
    
    return config;
  },
  
  // Experimental features
  experimental: {
    optimizePackageImports: ['lucide-react', '@eco/ui'],
    optimizeCss: true,
    scrollRestoration: true,
  },
};

module.exports = nextConfig;
```

### Performance Checklist

```markdown
## Performance Optimization Checklist

### Images
- [ ] Use next/image for automatic optimization
- [ ] Specify width and height to prevent layout shift
- [ ] Use appropriate formats (WebP, AVIF)
- [ ] Implement lazy loading for below-fold images
- [ ] Use blur placeholder for perceived performance

### Fonts
- [ ] Use next/font for font optimization
- [ ] Subset fonts to reduce file size
- [ ] Use font-display: swap for faster text render
- [ ] Preload critical fonts

### JavaScript
- [ ] Code split by route
- [ ] Lazy load components with dynamic imports
- [ ] Remove unused code (tree shaking)
- [ ] Minify and compress bundles
- [ ] Use React.lazy for heavy components

### CSS
- [ ] Purge unused Tailwind classes
- [ ] Minify CSS output
- [ ] Use CSS-in-JS only when necessary
- [ ] Inline critical CSS

### Caching
- [ ] Set appropriate cache headers
- [ ] Use SWC minifier (enabled by default)
- [ ] Implement service worker for offline support
- [ ] Use edge caching via CDN

### Core Web Vitals
- [ ] LCP < 2.5s
- [ ] FID < 100ms
- [ ] CLS < 0.1
```

---

## 11. 🚀 DEPLOYMENT

<div align="center">

### Deployment Targets

</div>

### Vercel Deployment

```bash
# vercel.json
{
  "buildCommand": "npm run build",
  "outputDirectory": ".next",
  "framework": "nextjs",
  "regions": ["iad1", "sfo1", "cdg1", "hnd1"],
  "routes": [
    { "src": "/api/(.*)", "dest": "/api/$1" },
    { "src": "/(.*)", "dest": "/$1" }
  ],
  "env": {
    "NEXT_PUBLIC_API_URL": "@api-url",
    "NEXTAUTH_SECRET": "@nextauth-secret",
    "DATABASE_URL": "@database-url"
  }
}
```

### Docker Deployment

```dockerfile
# apps/web/Dockerfile
FROM node:20-alpine AS base

# Install dependencies only when needed
FROM base AS deps
RUN apk add --no-cache libc6-compat
WORKDIR /app

COPY package.json package-lock.json* ./
RUN npm ci

# Rebuild the source code only when needed
FROM base AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .

ENV NEXT_TELEMETRY_DISABLED 1
RUN npm run build

# Production image, copy all the files
FROM base AS runner
WORKDIR /app

ENV NODE_ENV production
ENV NEXT_TELEMETRY_DISABLED 1

RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

COPY --from=builder /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

USER nextjs

EXPOSE 3000

ENV PORT 3000
ENV HOSTNAME "0.0.0.0"

CMD ["node", "server.js"]
```

### Docker Compose

```yaml
# apps/web/docker-compose.yml
version: '3.8'

services:
  web:
    build:
      context: .
      dockerfile: Dockerfile
    ports:
      - "3000:3000"
    environment:
      - NODE_ENV=production
      - NEXT_PUBLIC_API_URL=http://api:3001
      - NEXTAUTH_SECRET=${NEXTAUTH_SECRET}
      - DATABASE_URL=${DATABASE_URL}
    depends_on:
      - api
    networks:
      - eco-network
    restart: unless-stopped

networks:
  eco-network:
    external: true
```

---

## 12. 🧪 TESTING

<div align="center">

### Testing Strategy

</div>

### Jest Configuration

```javascript
// jest.config.js
const nextJest = require('next/jest');

const createJestConfig = nextJest({
  // Provide the path to your Next.js app to load next.config.js and .env files
  dir: './',
});

const customJestConfig = {
  setupFilesAfterEnv: ['<rootDir>/jest.setup.js'],
  testEnvironment: 'jest-environment-jsdom',
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/src/$1',
    '\\.(css|less|scss|sass)$': 'identity-obj-proxy',
  },
  testPathIgnorePatterns: ['<rootDir>/.next/', '<rootDir>/node_modules/'],
  collectCoverageFrom: [
    'src/**/*.{js,jsx,ts,tsx}',
    '!src/**/*.d.ts',
    '!**/node_modules/**',
  ],
  coverageThreshold: {
    global: {
      branches: 80,
      functions: 80,
      lines: 80,
      statements: 80,
    },
  },
};

module.exports = createJestConfig(customJestConfig);
```

### Test Examples

```typescript
// __tests__/components/Button.test.tsx
import { render, screen, fireEvent } from '@testing-library/react';
import { Button } from '@/components/ui/Button';

describe('Button Component', () => {
  it('renders with default props', () => {
    render(<Button>Click Me</Button>);
    expect(screen.getByRole('button', { name: 'Click Me' })).toBeInTheDocument();
  });

  it('handles click events', async () => {
    const handleClick = jest.fn();
    render(<Button onClick={handleClick}>Click Me</Button>);
    
    fireEvent.click(screen.getByRole('button'));
    expect(handleClick).toHaveBeenCalledTimes(1);
  });

  it('displays loading state', () => {
    render(<Button loading>Loading</Button>);
    expect(screen.getByTestId('spinner')).toBeInTheDocument();
  });

  it('is disabled when disabled prop is true', () => {
    render(<Button disabled>Disabled</Button>);
    expect(screen.getByRole('button')).toBeDisabled();
  });

  it('applies correct variant classes', () => {
    const { container } = render(<Button variant="destructive">Delete</Button>);
    expect(container.firstChild).toHaveClass('bg-destructive');
  });
});

// __tests__/hooks/useAuth.test.ts
import { renderHook, waitFor } from '@testing-library/react';
import { useAuth } from '@/lib/hooks/useAuth';
import { AuthProvider } from '@/components/providers/AuthProvider';

describe('useAuth Hook', () => {
  it('returns user when authenticated', async () => {
    const wrapper = ({ children }) => (
      <AuthProvider>{children}</AuthProvider>
    );

    const { result } = renderHook(() => useAuth(), { wrapper });

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });
  });

  it('provides login function', () => {
    const { result } = renderHook(() => useAuth(), { wrapper });
    
    expect(typeof result.current.login).toBe('function');
  });
});
```

---

## 13. 🔧 TROUBLESHOOTING

<div align="center">

### Common Issues & Solutions

</div>

### Issue 1: Hydration Mismatch

```typescript
// Problem: Server and client render different content
// Solution: Use useEffect for client-only rendering

'use client';

import { useState, useEffect } from 'react';

export function ClientOnlyComponent() {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return <div className="placeholder" />;
  }

  return <div>Client-only content</div>;
}
```

### Issue 2: Window is Undefined

```typescript
// Problem: Accessing window in SSR
// Solution: Check for window existence

import { useState, useEffect } from 'react';

export function useWindowSize() {
  const [windowSize, setWindowSize] = useState({ width: 0, height: 0 });

  useEffect(() => {
    // Only access window on client
    if (typeof window !== 'undefined') {
      const handleResize = () => {
        setWindowSize({
          width: window.innerWidth,
          height: window.innerHeight,
        });
      };

      window.addEventListener('resize', handleResize);
      handleResize();

      return () => window.removeEventListener('resize', handleResize);
    }
  }, []);

  return windowSize;
}
```

### Issue 3: Stale Closure in useEffect

```typescript
// Problem: useEffect uses stale state
// Solution: Use functional updates or useRef

// ❌ Stale closure
const [count, setCount] = useState(0);
useEffect(() => {
  const id = setInterval(() => {
    console.log(count); // Always 0!
  }, 1000);
  return () => clearInterval(id);
}, []); // Missing count dependency

// ✅ Functional update
const [count, setCount] = useState(0);
useEffect(() => {
  const id = setInterval(() => {
    setCount(prev => prev + 1); // Always gets latest value
  }, 1000);
  return () => clearInterval(id);
}, []);

// ✅ Using ref for latest value
const countRef = useRef(count);
useEffect(() => {
  countRef.current = count;
});

useEffect(() => {
  const id = setInterval(() => {
    console.log(countRef.current); // Always latest!
  }, 1000);
  return () => clearInterval(id);
}, []);
```

### Issue 4: Memory Leaks in Event Listeners

```typescript
// Problem: Event listeners not cleaned up
// Solution: Always return cleanup function

import { useEffect } from 'react';

function Component() {
  useEffect(() => {
    function handleResize() {
      console.log(window.innerWidth);
    }

    window.addEventListener('resize', handleResize);
    
    // Cleanup function - critical!
    return () => {
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  return <div>Window resize listener</div>;
}
```

---

## 📞 SUPPORT & CONTRIBUTING

<div align="center">

### Resources

| 📋 Resource | 🔗 Link |
|---|---|
| Documentation | `/docs` |
| API Reference | `/docs/api` |
| GitHub Issues | [Link](https://github.com) |
| Discord | [Link](https://discord.gg) |

### Contributing Guidelines

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

</div>

---

<div align="center">

## 🏆 WEB APPLICATION DOCUMENTATION COMPLETE

### 1000+ Lines of Detailed Technical Documentation

</div>
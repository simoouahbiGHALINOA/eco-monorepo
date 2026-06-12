# 🗄️ DATABASE PACKAGE - DETAILED DOCUMENTATION

<div align="center">

![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=for-the-badge&logo=typescript&logoColor=white)
![Prisma](https://img.shields.io/badge/Prisma-2D3748?style=for-the-badge&logo=prisma&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?style=for-the-badge&logo=postgresql&logoColor=white)

# 💾 DATABASE ORCHESTRATION LAYER

### 🚀 Type-Safe ORM • Multi-Database Support • Migration Management

<br/>

<img src="https://readme-typing-svg.herokuapp.com?font=Orbitron&weight=600&size=28&duration=3000&pause=800&color=10B981&center=true&vCenter=true&width=800&lines=Type-Safe+Database+Access;Multi-Database+Abstraction;Migration+Management;Schema+Versioning" />

</div>

---

## 📑 TABLE OF CONTENTS

1. [Overview](#overview)
2. [Prisma Setup](#prisma-setup)
3. [Schema Design](#schema-design)
4. [Query Builder](#query-builder)
5. [Relationships](#relationships)
6. [Migrations](#migrations)
7. [Seeding](#seeding)
8. [Multi-Database](#multi-database)
9. [Performance](#performance)
10. [Testing](#testing)

---

## 1. 🔍 OVERVIEW

<div align="center">

| 📋 Property | ⚡ Value |
|---|---|
| **Name** | `@eco/database` |
| **Version** | 0.0.1 |
| **Type** | Database ORM |
| **ORM** | Prisma 5+ |
| **Language** | TypeScript |
| **Drivers** | PostgreSQL, MongoDB, MySQL, SQLite |

</div>

### Directory Structure

```text
packages/database/
├── src/
│   ├── index.ts                    # Main exports
│   ├── client.ts                   # Prisma client
│   ├── repositories/              # Data access layer
│   │   ├── user.repository.ts
│   │   ├── post.repository.ts
│   │   └── ...
│   └── utils/
│       ├── pagination.ts
│       └── query-helpers.ts
│
├── prisma/
│   ├── schema.prisma              # Main schema
│   ├── schema/                    # Modular schemas
│   │   ├── user.prisma
│   │   ├── post.prisma
│   │   ├── auth.prisma
│   │   └── ...
│   └── seed.ts                    # Database seeder
│
├── package.json
├── tsconfig.json
└── README.md
```

---

## 2. 🏗️ PRISMA CLIENT

<div align="center>

### Client Setup

</div>

```typescript
// src/client.ts
import { PrismaClient } from '@prisma/client';

declare global {
  // Prevent multiple instances in development
  var prisma: PrismaClient | undefined;
}

export const prisma = global.prisma || new PrismaClient({
  log: process.env.NODE_ENV === 'development' 
    ? ['query', 'error', 'warn'] 
    : ['error'],
  
  // Connection pooling
  datasources: {
    db: {
      url: process.env.DATABASE_URL,
    },
  },
});

// Auto-reconnect on connection loss
prisma.$on('error', (e) => {
  console.error('Prisma Error:', e);
});

// Global singleton for development
if (process.env.NODE_ENV !== 'production') {
  global.prisma = prisma;
}

export default prisma;
```

### Main Exports

```typescript
// src/index.ts
export { prisma } from './client';

// Repository exports
export * from './repositories/user.repository';
export * from './repositories/post.repository';

// Utility exports
export * from './utils/pagination';
export * from './utils/query-helpers';

// Type exports
export type { User, Post, Session } from '@prisma/client';
```

---

## 3. 📐 SCHEMA DESIGN

<div align="center>

### Complete Schema

</div>

```prisma
// prisma/schema.prisma

generator client {
  provider = "prisma-client-js"
  output   = "../src/generated"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

// ============================================
// USER MANAGEMENT
// ============================================

model User {
  id            String    @id @default(uuid())
  email         String    @unique
  username      String    @unique
  password      String
  firstName     String?
  lastName      String?
  avatar        String?
  bio           String?
  
  // Status
  role          Role      @default(USER)
  status        UserStatus @default(ACTIVE)
  emailVerified DateTime?
  
  // Timestamps
  createdAt     DateTime  @default(now())
  updatedAt     DateTime  @updatedAt
  deletedAt     DateTime?
  
  // Relations
  accounts      Account[]
  sessions      Session[]
  posts         Post[]
  comments      Comment[]
  likes         Like[]
  followers      Follow[]  @relation("following")
  following     Follow[]  @relation("follower")
  notifications Notification[]
  
  @@index([email])
  @@index([username])
  @@index([role])
  @@map("users")
}

enum Role {
  ADMIN
  USER
  GUEST
}

enum UserStatus {
  ACTIVE
  INACTIVE
  SUSPENDED
  BANNED
}

// ============================================
// AUTHENTICATION
// ============================================

model Account {
  id           String   @id @default(uuid())
  userId       String
  provider     AuthProvider
  providerId   String
  
  // OAuth tokens
  accessToken  String?
  refreshToken String?
  expiresAt    DateTime?
  
  // Metadata
  createdAt    DateTime @default(now())
  updatedAt    DateTime @updatedAt
  
  // Relations
  user         User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  
  @@unique([provider, providerId])
  @@map("accounts")
}

enum AuthProvider {
  EMAIL
  GOOGLE
  GITHUB
  FACEBOOK
  TWITTER
  LINKEDIN
}

model Session {
  id          String   @id @default(uuid())
  userId      String
  token       String   @unique
  ipAddress   String?
  userAgent   String?
  
  // Security
  fingerprint String?
  isValid     Boolean  @default(true)
  
  // Expiration
  expiresAt   DateTime
  createdAt   DateTime @default(now())
  
  // Relations
  user        User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  
  @@index([token])
  @@index([userId])
  @@map("sessions")
}

// ============================================
// CONTENT
// ============================================

model Post {
  id          String    @id @default(uuid())
  title       String
  slug        String    @unique
  excerpt     String?
  content     String
  coverImage  String?
  
  // Status
  published   Boolean   @default(false)
  publishedAt DateTime?
  
  // Stats
  viewCount   Int       @default(0)
  likeCount   Int       @default(0)
  commentCount Int      @default(0)
  
  // Timestamps
  createdAt   DateTime  @default(now())
  updatedAt   DateTime  @updatedAt
  deletedAt   DateTime?
  
  // Relations
  authorId    String
  author      User      @relation(fields: [authorId], references: [id])
  
  categories  CategoryPost[]
  tags        TagPost[]
  comments    Comment[]
  likes       Like[]
  
  @@index([slug])
  @@index([authorId])
  @@index([published])
  @@map("posts")
}

model Comment {
  id        String   @id @default(uuid())
  content   String
  
  // Type
  type      CommentType @default(COMMENT)
  
  // Status
  approved  Boolean  @default(true)
  
  // Timestamps
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
  deletedAt DateTime?
  
  // Relations
  postId    String
  post      Post     @relation(fields: [postId], references: [id], onDelete: Cascade)
  
  authorId  String
  author    User     @relation(fields: [authorId], references: [id])
  
  parentId  String?
  parent    Comment?  @relation("CommentReplies", fields: [parentId], references: [id])
  replies   Comment[] @relation("CommentReplies")
  
  @@index([postId])
  @@index([authorId])
  @@map("comments")
}

enum CommentType {
  COMMENT
  REPLY
}

// ============================================
// TAXONOMY
// ============================================

model Category {
  id       String   @id @default(uuid())
  name     String   @unique
  slug     String   @unique
  description String?
  parentId String?
  
  parent   Category?  @relation("CategoryHierarchy", fields: [parentId], references: [id])
  children Category[] @relation("CategoryHierarchy")
  
  posts    CategoryPost[]
  
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
  
  @@map("categories")
}

model Tag {
  id    String @id @default(uuid())
  name  String @unique
  slug  String @unique
  
  posts TagPost[]
  
  createdAt DateTime @default(now())
  
  @@map("tags")
}

// ============================================
// SOCIAL
// ============================================

model Follow {
  id          String   @id @default(uuid())
  followerId  String
  followingId String
  
  follower    User @relation("follower", fields: [followerId], references: [id])
  following    User @relation("following", fields: [followingId], references: [id])
  
  createdAt   DateTime @default(now())
  
  @@unique([followerId, followingId])
  @@map("follows")
}

model Like {
  id       String   @id @default(uuid())
  
  userId   String
  user     User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  
  postId   String?
  post     Post?    @relation(fields: [postId], references: [id], onDelete: Cascade)
  
  createdAt DateTime @default(now())
  
  @@unique([userId, postId])
  @@map("likes")
}

// ============================================
// NOTIFICATIONS
// ============================================

model Notification {
  id       String   @id @default(uuid())
  userId   String
  
  type     NotificationType
  title    String
  message  String
  data     Json?
  
  read     Boolean  @default(false)
  readAt   DateTime?
  
  createdAt DateTime @default(now())
  
  user     User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  
  @@index([userId, read])
  @@map("notifications")
}

enum NotificationType {
  LIKE
  COMMENT
  FOLLOW
  MENTION
  SYSTEM
}

// ============================================
// JUNCTION TABLES
// ============================================

model CategoryPost {
  postId     String
  categoryId String
  
  post       Post     @relation(fields: [postId], references: [id], onDelete: Cascade)
  category   Category @relation(fields: [categoryId], references: [id], onDelete: Cascade)
  
  createdAt DateTime @default(now())
  
  @@id([postId, categoryId])
  @@map("category_posts")
}

model TagPost {
  postId String
  tagId  String
  
  post   Post @relation(fields: [postId], references: [id], onDelete: Cascade)
  tag    Tag  @relation(fields: [tagId], references: [id], onDelete: Cascade)
  
  createdAt DateTime @default(now())
  
  @@id([postId, tagId])
  @@map("tag_posts")
}
```

---

## 4. 🔍 QUERY BUILDER

<div align="center>

### Repository Pattern

</div>

```typescript
// src/repositories/user.repository.ts
import { prisma } from '../client';
import type { User, Prisma } from '@prisma/client';
import { paginate, PaginationOptions } from '../utils/pagination';

export interface CreateUserDTO {
  email: string;
  username: string;
  password: string;
  firstName?: string;
  lastName?: string;
  role?: 'ADMIN' | 'USER' | 'GUEST';
}

export interface UpdateUserDTO {
  email?: string;
  username?: string;
  firstName?: string;
  lastName?: string;
  avatar?: string;
  bio?: string;
  role?: 'ADMIN' | 'USER' | 'GUEST';
  status?: 'ACTIVE' | 'INACTIVE' | 'SUSPENDED' | 'BANNED';
}

export class UserRepository {
  /**
   * Find all users with pagination
   */
  async findAll(options: PaginationOptions & {
    search?: string;
    role?: string;
    status?: string;
  }) {
    const where: Prisma.UserWhereInput = {
      deletedAt: null,
    };

    if (options.search) {
      where.OR = [
        { email: { contains: options.search, mode: 'insensitive' } },
        { username: { contains: options.search, mode: 'insensitive' } },
        { firstName: { contains: options.search, mode: 'insensitive' } },
        { lastName: { contains: options.search, mode: 'insensitive' } },
      ];
    }

    if (options.role) {
      where.role = options.role as any;
    }

    if (options.status) {
      where.status = options.status as any;
    }

    return paginate(prisma.user, {
      where,
      page: options.page,
      limit: options.limit,
      orderBy: { createdAt: 'desc' },
      include: {
        _count: {
          select: {
            posts: true,
            followers: true,
            following: true,
          },
        },
      },
    });
  }

  /**
   * Find user by ID
   */
  async findById(id: string, includeRelations = false) {
    return prisma.user.findUnique({
      where: { id, deletedAt: null },
      include: includeRelations ? {
        accounts: true,
        posts: { take: 10, orderBy: { createdAt: 'desc' } },
        _count: {
          select: {
            followers: true,
            following: true,
            posts: true,
          },
        },
      } : undefined,
    });
  }

  /**
   * Find user by email
   */
  async findByEmail(email: string) {
    return prisma.user.findUnique({
      where: { email },
      include: { accounts: true },
    });
  }

  /**
   * Find user by username
   */
  async findByUsername(username: string) {
    return prisma.user.findUnique({
      where: { username },
    });
  }

  /**
   * Create new user
   */
  async create(data: CreateUserDTO) {
    return prisma.user.create({
      data: {
        email: data.email,
        username: data.username,
        password: data.password,
        firstName: data.firstName,
        lastName: data.lastName,
        role: data.role ?? 'USER',
      },
      select: {
        id: true,
        email: true,
        username: true,
        firstName: true,
        lastName: true,
        role: true,
        status: true,
        createdAt: true,
      },
    });
  }

  /**
   * Update user
   */
  async update(id: string, data: UpdateUserDTO) {
    return prisma.user.update({
      where: { id },
      data,
      select: {
        id: true,
        email: true,
        username: true,
        firstName: true,
        lastName: true,
        avatar: true,
        bio: true,
        role: true,
        status: true,
        updatedAt: true,
      },
    });
  }

  /**
   * Soft delete user
   */
  async softDelete(id: string) {
    return prisma.user.update({
      where: { id },
      data: { deletedAt: new Date() },
    });
  }

  /**
   * Hard delete user (admin only)
   */
  async hardDelete(id: string) {
    return prisma.user.delete({
      where: { id },
    });
  }

  /**
   * Update password
   */
  async updatePassword(id: string, hashedPassword: string) {
    return prisma.user.update({
      where: { id },
      data: { password: hashedPassword },
    });
  }

  /**
   * Verify email
   */
  async verifyEmail(id: string) {
    return prisma.user.update({
      where: { id },
      data: { emailVerified: new Date() },
    });
  }
}

export const userRepository = new UserRepository();
```

---

## 5. 🔗 RELATIONSHIPS

<div align="center>

### Complex Queries

</div>

```typescript
// src/repositories/post.repository.ts
export class PostRepository {
  /**
   * Get post with full relations
   */
  async findBySlug(slug: string) {
    return prisma.post.findUnique({
      where: { slug, deletedAt: null },
      include: {
        author: {
          select: {
            id: true,
            username: true,
            firstName: true,
            lastName: true,
            avatar: true,
          },
        },
        categories: {
          include: {
            category: true,
          },
        },
        tags: {
          include: {
            tag: true,
          },
        },
        comments: {
          where: { approved: true, parentId: null },
          include: {
            author: {
              select: {
                id: true,
                username: true,
                avatar: true,
              },
            },
            replies: {
              where: { approved: true },
              include: {
                author: {
                  select: {
                    id: true,
                    username: true,
                    avatar: true,
                  },
                },
              },
            },
          },
        },
        _count: {
          select: {
            likes: true,
            comments: true,
          },
        },
      },
    });
  }

  /**
   * Get user's feed
   */
  async getFeed(userId: string, options: PaginationOptions) {
    // Get following IDs
    const following = await prisma.follow.findMany({
      where: { followerId: userId },
      select: { followingId: true },
    });
    
    const followingIds = following.map(f => f.followingId);

    return paginate(prisma.post, {
      where: {
        published: true,
        authorId: { in: followingIds },
        deletedAt: null,
      },
      page: options.page,
      limit: options.limit,
      orderBy: { publishedAt: 'desc' },
      include: {
        author: {
          select: {
            id: true,
            username: true,
            avatar: true,
          },
        },
        categories: {
          include: { category: true },
        },
        _count: {
          select: {
            likes: true,
            comments: true,
          },
        },
      },
    });
  }

  /**
   * Get trending posts
   */
  async getTrending(options: PaginationOptions) {
    const oneWeekAgo = new Date();
    oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);

    return paginate(prisma.post, {
      where: {
        published: true,
        deletedAt: null,
        publishedAt: { gte: oneWeekAgo },
      },
      page: options.page,
      limit: options.limit,
      orderBy: {
        likeCount: 'desc',
      },
      include: {
        author: {
          select: {
            id: true,
            username: true,
            avatar: true,
          },
        },
        _count: {
          select: {
            likes: true,
            comments: true,
          },
        },
      },
    });
  }

  /**
   * Search posts
   */
  async search(query: string, options: PaginationOptions) {
    return paginate(prisma.post, {
      where: {
        published: true,
        deletedAt: null,
        OR: [
          { title: { contains: query, mode: 'insensitive' } },
          { content: { contains: query, mode: 'insensitive' } },
          { excerpt: { contains: query, mode: 'insensitive' } },
        ],
      },
      page: options.page,
      limit: options.limit,
      orderBy: { publishedAt: 'desc' },
      include: {
        author: {
          select: {
            id: true,
            username: true,
            avatar: true,
          },
        },
        categories: {
          include: { category: true },
        },
      },
    });
  }
}

export const postRepository = new PostRepository();
```

---

## 6. 🔄 MIGRATIONS

<div align="center>

### Migration Commands

</div>

```bash
# Generate migration
npx prisma migrate dev --name add_user_verification

# Apply migrations in production
npx prisma migrate deploy

# Reset database (WARNING: deletes all data)
npx prisma migrate reset

# Create empty migration
npx prisma migrate create add_custom_field

# Status of migrations
npx prisma migrate status

# Resolve migration conflicts
npx prisma migrate resolve --applied 20231010123000_init
npx prisma migrate resolve --rolled-back 20231010123000_init

# Generate Prisma Client after migration
npx prisma generate
```

### Schema Merge

```bash
# Merge modular schemas into main schema
npm run prisma:merge

# Then generate client
npm run prisma:generate
```

---

## 7. 🌱 SEEDING

<div align="center>

### Database Seeder

</div>

```typescript
// prisma/seed.ts
import { PrismaClient, Role, UserStatus } from '@prisma/client';
import { hash } from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seed...');

  // Create admin user
  const adminPassword = await hash('Admin123!', 12);
  const admin = await prisma.user.upsert({
    where: { email: 'admin@example.com' },
    update: {},
    create: {
      email: 'admin@example.com',
      username: 'admin',
      password: adminPassword,
      firstName: 'Admin',
      lastName: 'User',
      role: Role.ADMIN,
      status: UserStatus.ACTIVE,
      emailVerified: new Date(),
    },
  });
  console.log('✅ Admin user created:', admin.email);

  // Create demo users
  const demoPassword = await hash('Demo123!', 12);
  const demoUsers = await Promise.all([
    prisma.user.upsert({
      where: { email: 'john@example.com' },
      update: {},
      create: {
        email: 'john@example.com',
        username: 'johndoe',
        password: demoPassword,
        firstName: 'John',
        lastName: 'Doe',
        role: Role.USER,
        status: UserStatus.ACTIVE,
      },
    }),
    prisma.user.upsert({
      where: { email: 'jane@example.com' },
      update: {},
      create: {
        email: 'jane@example.com',
        username: 'janedoe',
        password: demoPassword,
        firstName: 'Jane',
        lastName: 'Doe',
        role: Role.USER,
        status: UserStatus.ACTIVE,
      },
    }),
  ]);
  console.log('✅ Demo users created');

  // Create categories
  const categories = ['Technology', 'Science', 'Business', 'Lifestyle', 'Travel'];
  for (const name of categories) {
    await prisma.category.upsert({
      where: { slug: name.toLowerCase() },
      update: {},
      create: {
        name,
        slug: name.toLowerCase(),
        description: `Articles about ${name.toLowerCase()}`,
      },
    });
  }
  console.log('✅ Categories created');

  // Create tags
  const tags = ['AI', 'Machine Learning', 'Web Dev', 'DevOps', 'Cloud'];
  for (const name of tags) {
    await prisma.tag.upsert({
      where: { slug: name.toLowerCase().replace(' ', '-') },
      update: {},
      create: {
        name,
        slug: name.toLowerCase().replace(' ', '-'),
      },
    });
  }
  console.log('✅ Tags created');

  // Create sample post
  const techCategory = await prisma.category.findUnique({
    where: { slug: 'technology' },
  });

  const aiTag = await prisma.tag.findUnique({
    where: { slug: 'ai' },
  });

  if (techCategory && aiTag) {
    await prisma.post.upsert({
      where: { slug: 'welcome-to-hyperscale-ai-os' },
      update: {},
      create: {
        title: 'Welcome to Hyperscale Global AI OS',
        slug: 'welcome-to-hyperscale-ai-os',
        excerpt: 'Explore the future of enterprise AI infrastructure.',
        content: '# Welcome\n\nThis is the beginning of an amazing journey...',
        published: true,
        publishedAt: new Date(),
        authorId: admin.id,
        categories: {
          create: [{ categoryId: techCategory.id }],
        },
        tags: {
          create: [{ tagId: aiTag.id }],
        },
      },
    });
    console.log('✅ Sample post created');
  }

  console.log('🎉 Database seeding completed!');
}

main()
  .catch((e) => {
    console.error('❌ Seeding failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
```

---

## 8. 💾 MULTI-DATABASE

<div align="center>

### Multiple Data Sources

</div>

```typescript
// src/multi-client.ts
import { PrismaClient } from '@prisma/client';

// Main database (PostgreSQL)
export const prisma = new PrismaClient({
  datasources: {
    db: {
      url: process.env.DATABASE_URL,
    },
  },
});

// Analytics database (separate connection)
export const analyticsPrisma = new PrismaClient({
  datasources: {
    db: {
      url: process.env.ANALYTICS_DATABASE_URL,
    },
  },
});

// User preferences (MongoDB - when supported)
export const mongoClient = new MongoClient(process.env.MONGO_URL!);

// Usage in repositories
export class AnalyticsRepository {
  async logEvent(event: AnalyticsEvent) {
    await analyticsPrisma.analyticsEvent.create({
      data: event,
    });
  }
}
```

---

## 9. ⚡ PERFORMANCE

<div align="center>

### Query Optimization

</div>

```typescript
// src/utils/query-helpers.ts

/**
 * Select only needed fields
 */
export const selectUserBasic = {
  id: true,
  username: true,
  email: true,
  avatar: true,
  firstName: true,
  lastName: true,
} as const;

/**
 * Select user with post count
 */
export const selectUserWithStats = {
  id: true,
  username: true,
  email: true,
  avatar: true,
  firstName: true,
  lastName: true,
  _count: {
    select: {
      posts: true,
      followers: true,
      following: true,
    },
  },
} as const;

/**
 * Pagination helper
 */
export async function paginate<T>(
  model: any,
  options: {
    where?: any;
    page: number;
    limit: number;
    orderBy?: any;
    include?: any;
    select?: any;
  }
): Promise<{ data: T[]; pagination: PaginationResult }> {
  const { where, page, limit, orderBy, include, select } = options;
  
  const [data, total] = await Promise.all([
    model.findMany({
      where,
      skip: (page - 1) * limit,
      take: limit,
      orderBy,
      include,
      select,
    }),
    model.count({ where }),
  ]);

  return {
    data,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
      hasNext: page * limit < total,
      hasPrev: page > 1,
    },
  };
}

export interface PaginationResult {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasNext: boolean;
  hasPrev: boolean;
}
```

---

## 10. 🧪 TESTING

<div align="center>

### Test Setup

</div>

```typescript
// __tests__/repositories/user.repository.test.ts
import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest';
import { userRepository } from '../../src/repositories/user.repository';
import { cleanupDatabase } from '../helpers/database';

describe('UserRepository', () => {
  beforeAll(async () => {
    // Setup test database
  });

  afterAll(async () => {
    await cleanupDatabase();
  });

  beforeEach(async () => {
    await cleanupDatabase();
  });

  describe('create', () => {
    it('should create a new user', async () => {
      const user = await userRepository.create({
        email: 'test@example.com',
        username: 'testuser',
        password: 'hashedpassword123',
        firstName: 'Test',
        lastName: 'User',
      });

      expect(user).toBeDefined();
      expect(user.email).toBe('test@example.com');
      expect(user.username).toBe('testuser');
      expect(user.id).toBeDefined();
    });

    it('should throw on duplicate email', async () => {
      await userRepository.create({
        email: 'test@example.com',
        username: 'testuser',
        password: 'password123',
      });

      await expect(
        userRepository.create({
          email: 'test@example.com',
          username: 'testuser2',
          password: 'password123',
        })
      ).rejects.toThrow();
    });
  });

  describe('findAll', () => {
    it('should return paginated users', async () => {
      // Create test users
      for (let i = 0; i < 25; i++) {
        await userRepository.create({
          email: `user${i}@example.com`,
          username: `user${i}`,
          password: 'password123',
        });
      }

      const result = await userRepository.findAll({
        page: 1,
        limit: 10,
      });

      expect(result.data.length).toBe(10);
      expect(result.pagination.total).toBe(25);
      expect(result.pagination.totalPages).toBe(3);
    });
  });
});
```

---

<div align="center>

## 🏆 DATABASE PACKAGE DOCUMENTATION COMPLETE

### Type-Safe ORM • Prisma • Multi-Database • Enterprise Patterns

</div>
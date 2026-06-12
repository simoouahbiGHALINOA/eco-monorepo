# 📡 API APPLICATION - DETAILED DOCUMENTATION

<div align="center">

![Fastify](https://img.shields.io/badge/Fastify-1E1E1E?style=for-the-badge&logo=fastify&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=for-the-badge&logo=typescript&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=node.js&logoColor=white)
![Prisma](https://img.shields.io/badge/Prisma-2D3748?style=for-the-badge&logo=prisma&logoColor=white)

# ⚡ NODE.JS + FASTIFY ENTERPRISE API

### 🚀 High-Performance REST API • Type-Safe • Auto-Validated

<br/>

<img src="https://readme-typing-svg.herokuapp.com?font=Orbitron&weight=600&size=28&duration=3000&pause=800&color=F97316&center=true&vCenter=true&width=800&lines=Enterprise+Fastify+API;High-Performance+REST+Endpoints;Type-Safe+Schemas;Zod+Validation+Layer" />

</div>

---

## 📑 TABLE OF CONTENTS

1. [Overview](#overview)
2. [Directory Structure](#directory-structure)
3. [Server Architecture](#server-architecture)
4. [Routes & Controllers](#routes--controllers)
5. [Services & Business Logic](#services--business-logic)
6. [Middleware](#middleware)
7. [Authentication & Authorization](#authentication--authorization)
8. [Database Integration](#database-integration)
9. [Validation & Error Handling](#validation--error-handling)
10. [Rate Limiting & CORS](#rate-limiting--cors)
11. [Caching Strategy](#caching-strategy)
12. [Logging & Monitoring](#logging--monitoring)
13. [Testing](#testing)
14. [Deployment](#deployment)

---

## 1. 🔍 OVERVIEW

<div align="center">

| 📋 Property | ⚡ Value |
|---|---|
| **Name** | `@eco/api` |
| **Port** | 3000 (dev), 3001 (production) |
| **Framework** | Fastify 4.x |
| **Language** | TypeScript 5+ |
| **Runtime** | Node.js 20+ |
| **Database** | PostgreSQL via Prisma |
| **Validation** | Zod schemas |
| **Documentation** | OpenAPI/Swagger |

</div>

### 🎯 Purpose

The **API Application** serves as the core backend service for the Hyperscale Global AI OS ecosystem. It provides:

- **RESTful Endpoints**: CRUD operations for all resources
- **Authentication**: JWT-based auth with refresh tokens
- **Authorization**: Role-based access control (RBAC)
- **Data Validation**: Zod schema validation on all inputs
- **Error Handling**: Consistent error responses
- **Rate Limiting**: Protection against abuse
- **Caching**: Redis-based response caching
- **Documentation**: Auto-generated OpenAPI specs

### 🌟 Key Features

```typescript
// Core capabilities of the API
const apiFeatures = {
  // Performance
  performance: {
    fastify: true,
    compression: true,
    keepAlive: true,
    http2: false, // HTTP/1.1 for wider compatibility
  },
  
  // Validation
  validation: {
    input: 'Zod schemas',
    output: 'TypeScript types',
    params: true,
    query: true,
    body: true,
  },
  
  // Security
  security: {
    rateLimit: true,
    cors: true,
    helmet: true,
    auth: 'JWT + Refresh tokens',
  },
  
  // Database
  database: {
    orm: 'Prisma',
    connection: 'Connection pooling',
    migrations: true,
    seed: true,
  },
  
  // Documentation
  documentation: {
    openapi: true,
    swagger: true,
    autoGenerate: true,
  },
};
```

---

## 2. 📁 DIRECTORY STRUCTURE

<div align="center">

```text
apps/api/
├── 📂 src/
│   ├── 📄 index.ts                     # Application entry point
│   ├── 📄 app.ts                       # Fastify instance creation
│   ├── 📄 server.ts                    # Server bootstrap
│   │
│   ├── 📂 config/                      # Configuration
│   │   ├── index.ts                    # Config loader
│   │   ├── database.ts                 # Database config
│   │   ├── redis.ts                    # Redis config
│   │   └── env.ts                      # Environment validation
│   │
│   ├── 📂 plugins/                     # Fastify plugins
│   │   ├── database.ts                 # Prisma plugin
│   │   ├── redis.ts                    # Redis plugin
│   │   ├── auth.ts                     # Authentication plugin
│   │   ├── swagger.ts                  # Swagger plugin
│   │   └── cors.ts                     # CORS plugin
│   │
│   ├── 📂 routes/                      # Route definitions
│   │   ├── index.ts                    # Route aggregator
│   │   ├── _module.ts                  # Base route module
│   │   │
│   │   ├── 📂 auth/
│   │   │   ├── index.ts                # Auth routes
│   │   │   ├── login.ts                # POST /auth/login
│   │   │   ├── register.ts             # POST /auth/register
│   │   │   ├── logout.ts               # POST /auth/logout
│   │   │   ├── refresh.ts              # POST /auth/refresh
│   │   │   └── forgot-password.ts      # POST /auth/forgot-password
│   │   │
│   │   ├── 📂 users/
│   │   │   ├── index.ts                # User routes
│   │   │   ├── list.ts                 # GET /users
│   │   │   ├── get.ts                  # GET /users/:id
│   │   │   ├── create.ts               # POST /users
│   │   │   ├── update.ts               # PATCH /users/:id
│   │   │   └── delete.ts               # DELETE /users/:id
│   │   │
│   │   ├── 📂 dashboard/
│   │   │   ├── index.ts                # Dashboard routes
│   │   │   ├── stats.ts                # GET /dashboard/stats
│   │   │   └── activities.ts          # GET /dashboard/activities
│   │   │
│   │   ├── 📂 chat/
│   │   │   ├── index.ts                # Chat routes
│   │   │   ├── conversations.ts        # Conversations CRUD
│   │   │   └── messages.ts             # Messages CRUD
│   │   │
│   │   └── 📂 _fallback.ts             # 404 fallback handler
│   │
│   ├── 📂 controllers/                 # Request handlers
│   │   ├── index.ts                    # Controller exports
│   │   ├── auth.controller.ts
│   │   ├── user.controller.ts
│   │   ├── dashboard.controller.ts
│   │   └── chat.controller.ts
│   │
│   ├── 📂 services/                    # Business logic
│   │   ├── index.ts                    # Service exports
│   │   ├── auth.service.ts
│   │   ├── user.service.ts
│   │   ├── token.service.ts
│   │   └── email.service.ts
│   │
│   ├── 📂 middleware/                  # Custom middleware
│   │   ├── index.ts                    # Middleware exports
│   │   ├── authenticate.ts             # JWT auth middleware
│   │   ├── authorize.ts                # RBAC middleware
│   │   ├── validate.ts                 # Validation middleware
│   │   ├── rateLimit.ts                # Rate limiting
│   │   └── errorHandler.ts             # Global error handler
│   │
│   ├── 📂 schemas/                     # Zod validation schemas
│   │   ├── index.ts                    # Schema exports
│   │   ├── auth.schema.ts
│   │   ├── user.schema.ts
│   │   ├── pagination.schema.ts
│   │   └── common.schema.ts
│   │
│   ├── 📂 utils/                       # Utilities
│   │   ├── index.ts                    # Utility exports
│   │   ├── response.ts                 # Response helpers
│   │   ├── errors.ts                   # Custom error classes
│   │   ├── logger.ts                   # Pino logger setup
│   │   └── constants.ts                # App constants
│   │
│   ├── 📂 types/                       # TypeScript types
│   │   ├── index.ts                    # Type exports
│   │   ├── fastify.ts                  # Fastify type extensions
│   │   └── routes.ts                   # Route types
│   │
│   └── 📂 docs/                        # OpenAPI documentation
│       ├── openapi.json                # Generated OpenAPI spec
│       └── components.ts               # OpenAPI components
│
├── 📂 prisma/                          # Database
│   ├── schema.prisma                   # Main schema
│   ├── seed.ts                         # Database seeder
│   └── migrations/                      # Migration history
│
├── 📂 tests/                           # Test files
│   ├── unit/                           # Unit tests
│   ├── integration/                    # Integration tests
│   └── fixtures/                       # Test fixtures
│
├── 📄 .env.example                     # Environment template
├── 📄 .env.test                        # Test environment
├── 📄 tsconfig.json                    # TypeScript config
├── 📄 package.json                     # Dependencies
├── 📄 Dockerfile                       # Docker config
└── 📄 README.md                        # Documentation
```

</div>

---

## 3. 🏗️ SERVER ARCHITECTURE

<div align="center">

### Application Bootstrap

</div>

```typescript
// src/app.ts
import Fastify, { FastifyInstance } from 'fastify';
import fastifyJwt from '@fastify/jwt';
import fastifyCookie from '@fastify/cookie';
import fastifyCors from '@fastify/cors';
import fastifyHelmet from '@fastify/helmet';
import fastifyRateLimit from '@fastify/rate-limit';
import { serializerCompiler, validatorCompiler, ZodTypeProvider } from 'fastify-type-provider-zod';

import { config } from './config';
import { databasePlugin } from './plugins/database';
import { redisPlugin } from './plugins/redis';
import { authPlugin } from './plugins/auth';
import { swaggerPlugin } from './plugins/swagger';
import { errorHandler } from './middleware/errorHandler';
import { routes } from './routes';

export type App = FastifyInstance;

export async function buildApp(options: BuildOptions = {}): Promise<App> {
  const app = Fastify({
    logger: options.logger ?? {
      level: config.logLevel,
      transport: config.isDev
        ? { target: 'pino-pretty', options: { colorize: true } }
        : undefined,
    },
    disableRequestLogging: false,
    requestIdHeader: 'x-request-id',
    requestIdLogLabel: 'requestId',
  });

  // Set custom serializer/validator (required for Zod)
  app.setSerializerCompiler(serializerCompiler);
  app.setValidatorCompiler(validatorCompiler);

  // Register global plugins
  await app.register(fastifyHelmet, {
    contentSecurityPolicy: false,
  });

  await app.register(fastifyCors, {
    origin: config.corsOrigins,
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    exposedHeaders: ['X-Total-Count', 'X-Page-Count'],
  });

  await app.register(fastifyCookie, {
    secret: config.cookieSecret,
    parseOptions: {},
  });

  await app.register(fastifyJwt, {
    secret: config.jwtSecret,
    sign: {
      expiresIn: config.jwtExpiresIn,
    },
    cookie: {
      cookieName: 'token',
      signed: true,
    },
  });

  await app.register(fastifyRateLimit, {
    max: config.rateLimitMax,
    timeWindow: config.rateLimitWindow,
    redis: undefined, // Use in-memory if no Redis
  });

  // Register custom plugins
  await app.register(databasePlugin);
  await app.register(redisPlugin);
  await app.register(authPlugin);
  await app.register(swaggerPlugin);

  // Set global error handler
  app.setErrorHandler(errorHandler);
  app.setNotFoundHandler({
    schema: {
      response: {
        404: { $ref: 'ErrorResponse' },
      },
    },
  });

  // Register routes
  await app.register(routes, { prefix: '/api/v1' });

  // Health check endpoint
  app.get('/health', async () => ({ status: 'ok', timestamp: Date.now() }));

  return app;
}
```

### Server Bootstrap

```typescript
// src/server.ts
import { buildApp } from './app';
import { config } from './config';

async function start() {
  try {
    const app = await buildApp();

    const address = await app.listen({
      port: config.port,
      host: config.host,
    });

    app.log.info(`🚀 Server ready at ${address}`);
    app.log.info(`📚 API Documentation: ${address}/docs`);

    // Graceful shutdown
    const signals: NodeJS.Signals[] = ['SIGINT', 'SIGTERM'];
    signals.forEach((signal) => {
      process.on(signal, async () => {
        app.log.info(`Received ${signal}, shutting down gracefully...`);
        await app.close();
        process.exit(0);
      });
    });
  } catch (err) {
    console.error('Failed to start server:', err);
    process.exit(1);
  }
}

start();
```

---

## 4. 📡 ROUTES & CONTROLLERS

<div align="center">

### Route Definition Pattern

</div>

### Route Module Pattern

```typescript
// routes/_module.ts - Base route module
import { FastifyInstance, FastifyPluginAsync } from 'fastify';
import { ZodTypeProvider } from 'fastify-type-provider-zod';

export interface RouteModule {
  prefix: string;
  routes: FastifyPluginAsync;
}

export function createRouteModule(
  prefix: string,
  routes: FastifyPluginAsync
): RouteModule {
  return { prefix, routes };
}

// Base controller interface
export interface BaseController {
  // Common CRUD operations
  list(request: Request, reply: Reply): Promise<void>;
  get(request: Request, reply: Reply): Promise<void>;
  create(request: Request, reply: Reply): Promise<void>;
  update(request: Request, reply: Reply): Promise<void>;
  delete(request: Request, reply: Reply): Promise<void>;
}
```

### User Routes Example

```typescript
// routes/users/index.ts
import { FastifyPluginAsync } from 'fastify';
import { ZodTypeProvider } from 'fastify-type-provider-zod';
import { authenticate } from '@/middleware/authenticate';
import { listUsers } from './list';
import { getUser } from './get';
import { createUser } from './create';
import { updateUser } from './update';
import { deleteUser } from './delete';

const router: FastifyPluginAsync = async (fastify) => {
  const provider = fastify.withTypeProvider<ZodTypeProvider>();

  // All routes require authentication
  provider.addHook('onRequest', authenticate);

  // GET /users - List all users (paginated)
  provider.get('/', {
    schema: {
      description: 'Get paginated list of users',
      tags: ['users'],
      querystring: {
        type: 'object',
        properties: {
          page: { type: 'integer', minimum: 1, default: 1 },
          limit: { type: 'integer', minimum: 1, maximum: 100, default: 20 },
          search: { type: 'string' },
          role: { type: 'string', enum: ['admin', 'user', 'guest'] },
          sort: { type: 'string', enum: ['createdAt', 'name', 'email'] },
          order: { type: 'string', enum: ['asc', 'desc'] },
        },
      },
      response: {
        200: {
          type: 'object',
          properties: {
            data: { type: 'array', items: { $ref: 'User' } },
            pagination: { $ref: 'Pagination' },
          },
        },
      },
    },
  }, listUsers);

  // GET /users/:id - Get single user
  provider.get('/:id', {
    schema: {
      description: 'Get user by ID',
      tags: ['users'],
      params: {
        type: 'object',
        properties: { id: { type: 'string', format: 'uuid' } },
        required: ['id'],
      },
      response: {
        200: { $ref: 'User' },
        404: { $ref: 'NotFoundError' },
      },
    },
  }, getUser);

  // POST /users - Create new user
  provider.post('/', {
    schema: {
      description: 'Create new user',
      tags: ['users'],
      body: { $ref: 'CreateUserSchema' },
      response: {
        201: { $ref: 'User' },
        400: { $ref: 'ValidationError' },
      },
    },
  }, createUser);

  // PATCH /users/:id - Update user
  provider.patch('/:id', {
    schema: {
      description: 'Update user',
      tags: ['users'],
      params: {
        type: 'object',
        properties: { id: { type: 'string', format: 'uuid' } },
        required: ['id'],
      },
      body: { $ref: 'UpdateUserSchema' },
      response: {
        200: { $ref: 'User' },
        404: { $ref: 'NotFoundError' },
      },
    },
  }, updateUser);

  // DELETE /users/:id - Delete user
  provider.delete('/:id', {
    schema: {
      description: 'Delete user',
      tags: ['users'],
      params: {
        type: 'object',
        properties: { id: { type: 'string', format: 'uuid' } },
        required: ['id'],
      },
      response: {
        204: { type: 'null' },
        404: { $ref: 'NotFoundError' },
      },
    },
  }, deleteUser);
}

export default router;
```

### Controller Implementation

```typescript
// controllers/user.controller.ts
import { ZodTypeProvider } from 'fastify-type-provider-zod';
import type { FastifyRequest, FastifyReply } from 'fastify';
import { userService } from '@/services/user.service';
import { CreateUserSchema, UpdateUserSchema, PaginationSchema } from '@/schemas/user.schema';
import { NotFoundError, UnauthorizedError } from '@/utils/errors';

export const listUsers = async (
  request: FastifyRequest<{ Querystring: PaginationSchema }>,
  reply: FastifyReply
) => {
  const { page, limit, search, role, sort, order } = request.query;

  const result = await userService.findAll({
    page,
    limit,
    search,
    role,
    sort,
    order,
  });

  return reply.send({
    data: result.data,
    pagination: result.pagination,
  });
};

export const getUser = async (
  request: FastifyRequest<{ Params: { id: string } }>,
  reply: FastifyReply
) => {
  const { id } = request.params;

  const user = await userService.findById(id);

  if (!user) {
    throw new NotFoundError('User not found');
  }

  return reply.send(user);
};

export const createUser = async (
  request: FastifyRequest<{ Body: CreateUserSchema }>,
  reply: FastifyReply
) => {
  const data = request.body;

  // Check if email already exists
  const existingUser = await userService.findByEmail(data.email);
  if (existingUser) {
    return reply.status(400).send({
      error: 'Validation Error',
      message: 'Email already registered',
      statusCode: 400,
    });
  }

  const user = await userService.create(data);

  return reply.status(201).send(user);
};

export const updateUser = async (
  request: FastifyRequest<{ Params: { id: string }; Body: UpdateUserSchema }>,
  reply: FastifyReply
) => {
  const { id } = request.params;
  const data = request.body;

  // Check if user exists
  const existingUser = await userService.findById(id);
  if (!existingUser) {
    throw new NotFoundError('User not found');
  }

  // Check ownership or admin
  const currentUser = request.user;
  if (currentUser.id !== id && currentUser.role !== 'admin') {
    throw new UnauthorizedError('Not authorized to update this user');
  }

  const user = await userService.update(id, data);

  return reply.send(user);
};

export const deleteUser = async (
  request: FastifyRequest<{ Params: { id: string } }>,
  reply: FastifyReply
) => {
  const { id } = request.params;

  // Check if user exists
  const existingUser = await userService.findById(id);
  if (!existingUser) {
    throw new NotFoundError('User not found');
  }

  // Soft delete (mark as deleted)
  await userService.softDelete(id);

  return reply.status(204).send();
};
```

---

## 5. ⚙️ SERVICES & BUSINESS LOGIC

<div align="center>

### Service Layer Pattern

</div>

```typescript
// services/user.service.ts
import { prisma } from '@/lib/database';
import type { User, Prisma } from '@prisma/client';
import { hash } from 'bcrypt';
import { CreateUserSchema, UpdateUserSchema } from '@/schemas/user.schema';

export class UserService {
  /**
   * Find all users with pagination and filtering
   */
  async findAll(params: {
    page?: number;
    limit?: number;
    search?: string;
    role?: string;
    sort?: string;
    order?: 'asc' | 'desc';
  }) {
    const { page = 1, limit = 20, search, role, sort = 'createdAt', order = 'desc' } = params;
    const skip = (page - 1) * limit;

    // Build where clause
    const where: Prisma.UserWhereInput = {};
    
    if (search) {
      where.OR = [
        { email: { contains: search, mode: 'insensitive' } },
        { name: { contains: search, mode: 'insensitive' } },
      ];
    }
    
    if (role) {
      where.role = role;
    }

    where.deletedAt = null;

    // Get total count for pagination
    const total = await prisma.user.count({ where });

    // Get users
    const users = await prisma.user.findMany({
      where,
      skip,
      take: limit,
      orderBy: { [sort]: order },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        image: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    return {
      data: users,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  /**
   * Find user by ID
   */
  async findById(id: string): Promise<User | null> {
    return prisma.user.findUnique({
      where: { id, deletedAt: null },
    });
  }

  /**
   * Find user by email
   */
  async findByEmail(email: string): Promise<User | null> {
    return prisma.user.findUnique({
      where: { email },
    });
  }

  /**
   * Create new user
   */
  async create(data: CreateUserSchema): Promise<User> {
    const hashedPassword = await hash(data.password, 12);

    return prisma.user.create({
      data: {
        email: data.email,
        name: data.name,
        password: hashedPassword,
        role: data.role || 'user',
      },
    });
  }

  /**
   * Update user
   */
  async update(id: string, data: UpdateUserSchema): Promise<User> {
    const updateData: Prisma.UserUpdateInput = {};

    if (data.name !== undefined) updateData.name = data.name;
    if (data.email !== undefined) updateData.email = data.email;
    if (data.role !== undefined) updateData.role = data.role;
    if (data.image !== undefined) updateData.image = data.image;
    if (data.password !== undefined) {
      updateData.password = await hash(data.password, 12);
    }

    return prisma.user.update({
      where: { id },
      data: updateData,
    });
  }

  /**
   * Soft delete user
   */
  async softDelete(id: string): Promise<void> {
    await prisma.user.update({
      where: { id },
      data: { deletedAt: new Date() },
    });
  }

  /**
   * Hard delete user (admin only)
   */
  async hardDelete(id: string): Promise<void> {
    await prisma.user.delete({
      where: { id },
    });
  }
}

export const userService = new UserService();
```

---

## 6. 🛡️ MIDDLEWARE

<div align="center>

### Authentication Middleware

</div>

```typescript
// middleware/authenticate.ts
import { ZodTypeProvider } from 'fastify-type-provider-zod';
import { FastifyRequest, FastifyReply } from 'fastify';
import { UnauthorizedError } from '@/utils/errors';

export async function authenticate(
  request: FastifyRequest,
  reply: FastifyReply
) {
  try {
    // Get token from header or cookie
    const token = request.headers.authorization?.replace('Bearer ', '') 
      || request.cookies.token;

    if (!token) {
      throw new UnauthorizedError('No authentication token provided');
    }

    // Verify JWT
    const decoded = await request.jwtVerify<{
      id: string;
      email: string;
      role: string;
    }>();

    // Attach user to request
    request.user = {
      id: decoded.id,
      email: decoded.email,
      role: decoded.role as 'admin' | 'user' | 'guest',
    };
  } catch (error) {
    if (error instanceof UnauthorizedError) {
      throw error;
    }
    throw new UnauthorizedError('Invalid or expired token');
  }
}

// Type augmentation for Fastify request
declare module 'fastify' {
  interface FastifyRequest {
    user?: {
      id: string;
      email: string;
      role: 'admin' | 'user' | 'guest';
    };
  }
}
```

### Authorization Middleware

```typescript
// middleware/authorize.ts
import { FastifyRequest, FastifyReply } from 'fastify';
import { ForbiddenError } from '@/utils/errors';

type Role = 'admin' | 'user' | 'guest';

export function authorize(...allowedRoles: Role[]) {
  return async (request: FastifyRequest, reply: FastifyReply) => {
    const user = request.user;

    if (!user) {
      throw new ForbiddenError('User not authenticated');
    }

    if (!allowedRoles.includes(user.role)) {
      throw new ForbiddenError(
        `Access denied. Required roles: ${allowedRoles.join(', ')}`
      );
    }
  };
}

// Usage in routes:
// provider.delete('/:id', { preHandler: authorize('admin') }, deleteHandler);
// provider.patch('/:id', { preHandler: authorize('admin', 'user') }, updateHandler);
```

### Error Handler

```typescript
// middleware/errorHandler.ts
import { FastifyError, FastifyReply, FastifyRequest } from 'fastify';
import { ZodError } from 'zod';
import {
  NotFoundError,
  UnauthorizedError,
  ForbiddenError,
  ValidationError,
  ApiError,
} from '@/utils/errors';

export function errorHandler(
  error: FastifyError,
  request: FastifyRequest,
  reply: FastifyReply
) {
  request.log.error(error);

  // Handle Zod validation errors
  if (error instanceof ZodError) {
    return reply.status(400).send({
      error: 'Validation Error',
      message: 'Request validation failed',
      statusCode: 400,
      details: error.errors.map((e) => ({
        path: e.path.join('.'),
        message: e.message,
      })),
    });
  }

  // Handle custom API errors
  if (error instanceof ApiError) {
    return reply.status(error.statusCode).send({
      error: error.name,
      message: error.message,
      statusCode: error.statusCode,
    });
  }

  // Handle Fastify validation errors
  if (error.validation) {
    return reply.status(400).send({
      error: 'Validation Error',
      message: error.message,
      statusCode: 400,
      details: error.validation,
    });
  }

  // Handle unknown errors
  const statusCode = error.statusCode || 500;
  const message = statusCode === 500 
    ? 'Internal server error' 
    : error.message;

  return reply.status(statusCode).send({
    error: 'Server Error',
    message,
    statusCode,
  });
}
```

---

## 7. 🔐 AUTHENTICATION & AUTHORIZATION

<div align="center>

### Auth Service

</div>

```typescript
// services/auth.service.ts
import { prisma } from '@/lib/database';
import { compare, hash } from 'bcrypt';
import { sign, verify, TokenExpiredError } from 'jsonwebtoken';
import type { User } from '@prisma/client';
import { UnauthorizedError, ConflictError } from '@/utils/errors';

interface TokenPayload {
  id: string;
  email: string;
  role: string;
}

interface AuthResult {
  user: User;
  accessToken: string;
  refreshToken: string;
}

export class AuthService {
  private readonly accessTokenSecret: string;
  private readonly refreshTokenSecret: string;
  private readonly accessTokenExpiry = '15m';
  private readonly refreshTokenExpiry = '7d';

  constructor() {
    this.accessTokenSecret = process.env.JWT_SECRET!;
    this.refreshTokenSecret = process.env.JWT_REFRESH_SECRET!;
  }

  /**
   * Register new user
   */
  async register(data: {
    email: string;
    password: string;
    name: string;
  }): Promise<AuthResult> {
    // Check if user exists
    const existingUser = await prisma.user.findUnique({
      where: { email: data.email },
    });

    if (existingUser) {
      throw new ConflictError('Email already registered');
    }

    // Hash password
    const hashedPassword = await hash(data.password, 12);

    // Create user
    const user = await prisma.user.create({
      data: {
        email: data.email,
        name: data.name,
        password: hashedPassword,
      },
    });

    // Generate tokens
    return this.generateTokens(user);
  }

  /**
   * Login user
   */
  async login(email: string, password: string): Promise<AuthResult> {
    // Find user
    const user = await prisma.user.findUnique({
      where: { email, deletedAt: null },
    });

    if (!user) {
      throw new UnauthorizedError('Invalid email or password');
    }

    // Verify password
    const isValidPassword = await compare(password, user.password);
    if (!isValidPassword) {
      throw new UnauthorizedError('Invalid email or password');
    }

    // Update last login
    await prisma.user.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date() },
    });

    // Generate tokens
    return this.generateTokens(user);
  }

  /**
   * Refresh access token
   */
  async refresh(refreshToken: string): Promise<AuthResult> {
    try {
      // Verify refresh token
      const decoded = verify(refreshToken, this.refreshTokenSecret) as TokenPayload;

      // Find user
      const user = await prisma.user.findUnique({
        where: { id: decoded.id, deletedAt: null },
      });

      if (!user) {
        throw new UnauthorizedError('User not found');
      }

      // Generate new tokens
      return this.generateTokens(user);
    } catch (error) {
      if (error instanceof TokenExpiredError) {
        throw new UnauthorizedError('Refresh token expired');
      }
      throw new UnauthorizedError('Invalid refresh token');
    }
  }

  /**
   * Logout (invalidate refresh token)
   */
  async logout(userId: string): Promise<void> {
    // In production, you might want to blacklist the refresh token
    // or maintain a token version in the user record
    await prisma.user.update({
      where: { id: userId },
      data: { refreshTokenVersion: { increment: 1 } },
    });
  }

  /**
   * Generate access and refresh tokens
   */
  private generateTokens(user: User): AuthResult {
    const payload: TokenPayload = {
      id: user.id,
      email: user.email,
      role: user.role,
    };

    const accessToken = sign(payload, this.accessTokenSecret, {
      expiresIn: this.accessTokenExpiry,
    });

    const refreshToken = sign(payload, this.refreshTokenSecret, {
      expiresIn: this.refreshTokenExpiry,
    });

    return {
      user,
      accessToken,
      refreshToken,
    };
  }

  /**
   * Verify access token
   */
  verifyAccessToken(token: string): TokenPayload {
    return verify(token, this.accessTokenSecret) as TokenPayload;
  }
}

export const authService = new AuthService();
```

---

## 8. 💾 DATABASE INTEGRATION

<div align="center>

### Prisma Schema

</div>

```prisma
// prisma/schema.prisma

generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

model User {
  id               String    @id @default(uuid())
  email            String    @unique
  name             String
  password         String
  role             Role      @default(user)
  image            String?
  emailVerified    DateTime?
  
  // Auth fields
  refreshTokenVersion Int     @default(0)
  lastLoginAt        DateTime?
  
  // Timestamps
  createdAt        DateTime  @default(now())
  updatedAt        DateTime  @updatedAt
  deletedAt        DateTime?

  // Relations
  sessions         Session[]
  accounts         Account[]
  posts            Post[]
  comments         Comment[]

  @@index([email])
  @@index([role])
  @@map("users")
}

enum Role {
  admin
  user
  guest
}

model Session {
  id           String   @id @default(uuid())
  userId       String
  token        String   @unique
  expiresAt    DateTime
  userAgent    String?
  ipAddress    String?
  createdAt    DateTime @default(now())
  
  user         User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  
  @@index([token])
  @@index([userId])
  @@map("sessions")
}

model Account {
  id           String   @id @default(uuid())
  userId       String
  provider     String
  providerId   String
  accessToken  String?
  refreshToken String?
  expiresAt    DateTime?
  createdAt    DateTime @default(now())
  
  user         User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  
  @@unique([provider, providerId])
  @@map("accounts")
}

model Post {
  id          String   @id @default(uuid())
  title       String
  content     String
  slug        String   @unique
  published   Boolean  @default(false)
  authorId    String
  author      User     @relation(fields: [authorId], references: [id])
  tags        Tag[]
  comments    Comment[]
  
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
  
  @@index([slug])
  @@index([authorId])
  @@map("posts")
}

model Comment {
  id        String   @id @default(uuid())
  content   String
  postId    String
  authorId  String
  post      Post     @relation(fields: [postId], references: [id], onDelete: Cascade)
  author    User     @relation(fields: [authorId], references: [id])
  
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
  
  @@map("comments")
}

model Tag {
  id    String @id @default(uuid())
  name  String @unique
  posts Post[]
  
  @@map("tags")
}
```

---

## 9. ✅ VALIDATION & ERROR HANDLING

<div align="center>

### Zod Schemas

</div>

```typescript
// schemas/auth.schema.ts
import { z } from 'zod';

export const LoginSchema = z.object({
  email: z.string().email('Invalid email format'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
});

export const RegisterSchema = z.object({
  email: z.string().email('Invalid email format'),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .regex(
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
      'Password must contain uppercase, lowercase, and number'
    ),
  name: z.string().min(2, 'Name must be at least 2 characters'),
});

export const ForgotPasswordSchema = z.object({
  email: z.string().email('Invalid email format'),
});

export const ResetPasswordSchema = z.object({
  token: z.string(),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .regex(
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
      'Password must contain uppercase, lowercase, and number'
    ),
});

export type LoginInput = z.infer<typeof LoginSchema>;
export type RegisterInput = z.infer<typeof RegisterSchema>;
export type ForgotPasswordInput = z.infer<typeof ForgotPasswordSchema>;
export type ResetPasswordInput = z.infer<typeof ResetPasswordSchema>;
```

```typescript
// schemas/user.schema.ts
import { z } from 'zod';

export const PaginationSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  search: z.string().optional(),
  role: z.enum(['admin', 'user', 'guest']).optional(),
  sort: z.enum(['createdAt', 'name', 'email']).default('createdAt'),
  order: z.enum(['asc', 'desc']).default('desc'),
});

export const CreateUserSchema = z.object({
  email: z.string().email('Invalid email format'),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .regex(
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
      'Password must contain uppercase, lowercase, and number'
    ),
  name: z.string().min(2, 'Name must be at least 2 characters'),
  role: z.enum(['admin', 'user', 'guest']).default('user'),
});

export const UpdateUserSchema = z.object({
  email: z.string().email('Invalid email format').optional(),
  name: z.string().min(2, 'Name must be at least 2 characters').optional(),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .regex(
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
      'Password must contain uppercase, lowercase, and number'
    )
    .optional(),
  role: z.enum(['admin', 'user', 'guest']).optional(),
  image: z.string().url('Invalid image URL').optional(),
});

export const UserParamsSchema = z.object({
  id: z.string().uuid('Invalid user ID'),
});

export type PaginationInput = z.infer<typeof PaginationSchema>;
export type CreateUserInput = z.infer<typeof CreateUserSchema>;
export type UpdateUserInput = z.infer<typeof UpdateUserSchema>;
export type UserParams = z.infer<typeof UserParamsSchema>;
```

### Custom Error Classes

```typescript
// utils/errors.ts
export class ApiError extends Error {
  constructor(
    public statusCode: number,
    public name: string,
    message: string
  ) {
    super(message);
    this.name = name;
    Error.captureStackTrace(this, this.constructor);
  }
}

export class NotFoundError extends ApiError {
  constructor(message = 'Resource not found') {
    super(404, 'Not Found', message);
  }
}

export class UnauthorizedError extends ApiError {
  constructor(message = 'Unauthorized') {
    super(401, 'Unauthorized', message);
  }
}

export class ForbiddenError extends ApiError {
  constructor(message = 'Access forbidden') {
    super(403, 'Forbidden', message);
  }
}

export class ValidationError extends ApiError {
  constructor(message = 'Validation failed', public details?: any) {
    super(400, 'Validation Error', message);
  }
}

export class ConflictError extends ApiError {
  constructor(message = 'Resource already exists') {
    super(409, 'Conflict', message);
  }
}

export class TooManyRequestsError extends ApiError {
  constructor(message = 'Too many requests') {
    super(429, 'Too Many Requests', message);
  }
}
```

---

## 10. ⚡ RATE LIMITING & CORS

<div align="center>

### Security Configuration

</div>

```typescript
// config/index.ts
export const config = {
  // Server
  port: parseInt(process.env.PORT || '3000', 10),
  host: process.env.HOST || '0.0.0.0',
  
  // Environment
  isDev: process.env.NODE_ENV !== 'production',
  isProd: process.env.NODE_ENV === 'production',
  
  // CORS
  corsOrigins: process.env.CORS_ORIGINS?.split(',') || [
    'http://localhost:3000',
    'http://localhost:3001',
  ],
  
  // Rate Limiting
  rateLimitMax: parseInt(process.env.RATE_LIMIT_MAX || '100', 10),
  rateLimitWindow: process.env.RATE_LIMIT_WINDOW || '1 minute',
  
  // JWT
  jwtSecret: process.env.JWT_SECRET!,
  jwtRefreshSecret: process.env.JWT_REFRESH_SECRET!,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '15m',
  jwtRefreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d',
  
  // Cookies
  cookieSecret: process.env.COOKIE_SECRET!,
  
  // Database
  databaseUrl: process.env.DATABASE_URL!,
  
  // Redis
  redisUrl: process.env.REDIS_URL || 'redis://localhost:6379',
  
  // Logging
  logLevel: process.env.LOG_LEVEL || 'info',
  
  // Email
  emailProvider: process.env.EMAIL_PROVIDER || 'resend',
  emailApiKey: process.env.EMAIL_API_KEY,
  emailFrom: process.env.EMAIL_FROM || 'noreply@example.com',
} as const;
```

---

## 11. 💾 CACHING STRATEGY

<div align="center>

### Redis Caching

</div>

```typescript
// plugins/redis.ts
import Fastify from 'fastify';
import Redis from 'ioredis';
import fp from 'fastify-plugin';

declare module 'fastify' {
  interface FastifyInstance {
    redis: Redis;
  }
}

async function redisPlugin(fastify: Fastify) {
  const redis = new Redis(process.env.REDIS_URL || 'redis://localhost:6379', {
    maxRetriesPerRequest: 3,
    retryStrategy(times) {
      const delay = Math.min(times * 50, 2000);
      return delay;
    },
  });

  redis.on('error', (err) => {
    fastify.log.error('Redis error:', err);
  });

  redis.on('connect', () => {
    fastify.log.info('Redis connected');
  });

  fastify.decorate('redis', redis);

  fastify.addHook('onClose', async () => {
    await redis.quit();
  });
}

export default fp(redisPlugin, {
  name: 'redis',
  fastify: '4.x',
});
```

### Cache Utilities

```typescript
// utils/cache.ts
import type { Redis } from 'ioredis';

export class CacheService {
  constructor(private redis: Redis) {}

  /**
   * Get cached value
   */
  async get<T>(key: string): Promise<T | null> {
    const value = await this.redis.get(key);
    if (!value) return null;
    
    try {
      return JSON.parse(value) as T;
    } catch {
      return value as unknown as T;
    }
  }

  /**
   * Set cached value with expiration
   */
  async set(key: string, value: any, ttlSeconds = 3600): Promise<void> {
    const serialized = typeof value === 'string' ? value : JSON.stringify(value);
    await this.redis.setex(key, ttlSeconds, serialized);
  }

  /**
   * Delete cached value
   */
  async del(key: string): Promise<void> {
    await this.redis.del(key);
  }

  /**
   * Delete keys matching pattern
   */
  async delPattern(pattern: string): Promise<void> {
    const keys = await this.redis.keys(pattern);
    if (keys.length > 0) {
      await this.redis.del(...keys);
    }
  }

  /**
   * Cache with fetch pattern (cache-aside)
   */
  async fetch<T>(
    key: string,
    fetchFn: () => Promise<T>,
    ttlSeconds = 3600
  ): Promise<T> {
    const cached = await this.get<T>(key);
    if (cached !== null) {
      return cached;
    }

    const value = await fetchFn();
    await this.set(key, value, ttlSeconds);
    return value;
  }
}
```

---

## 12. 📋 LOGGING & MONITORING

<div align="center>

### Pino Logger Configuration

</div>

```typescript
// utils/logger.ts
import pino from 'pino';

export const logger = pino({
  level: process.env.LOG_LEVEL || 'info',
  
  // Transport for development
  transport: process.env.NODE_ENV !== 'production'
    ? {
        target: 'pino-pretty',
        options: {
          colorize: true,
          translateTime: 'SYS:standard',
          ignore: 'pid,hostname',
        },
      }
    : undefined,

  // Redact sensitive fields
  redact: {
    paths: [
      'req.headers.authorization',
      'req.headers["x-api-key"]',
      'password',
      'token',
      'cookie',
    ],
    censor: '[REDACTED]',
  },

  // Base fields
  base: {
    service: 'eco-api',
    version: process.env.npm_package_version,
  },

  // Formatter
  formatters: {
    level: (label) => ({ level: label }),
  },

  // Timestamp
  timestamp: pino.stdTimeFunctions.isoTime,
});

// Request logging
export function logRequest(request: FastifyRequest, reply: FastifyReply) {
  const start = request.startTime;
  const duration = start ? Date.now() - start : 0;

  request.log.info({
    method: request.method,
    url: request.url,
    statusCode: reply.statusCode,
    duration,
    requestId: request.id,
  });
}
```

---

## 13. 🧪 TESTING

<div align="center>

### Test Examples

</div>

```typescript
// tests/integration/auth.test.ts
import { buildApp } from '../../src/app';
import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest';
import Fastify from 'fastify';

describe('Auth Endpoints', () => {
  let app: Awaited<ReturnType<typeof buildApp>>;
  let testUser: { email: string; password: string; name: string };

  beforeAll(async () => {
    app = await buildApp({ logger: false });
    await app.ready();

    testUser = {
      email: 'test@example.com',
      password: 'TestPassword123!',
      name: 'Test User',
    };
  });

  afterAll(async () => {
    await app.close();
  });

  describe('POST /api/v1/auth/register', () => {
    it('should register a new user', async () => {
      const response = await app.inject({
        method: 'POST',
        url: '/api/v1/auth/register',
        payload: testUser,
      });

      expect(response.statusCode).toBe(201);
      const body = JSON.parse(response.body);
      expect(body.user).toBeDefined();
      expect(body.accessToken).toBeDefined();
      expect(body.refreshToken).toBeDefined();
    });

    it('should reject duplicate email', async () => {
      await app.inject({
        method: 'POST',
        url: '/api/v1/auth/register',
        payload: testUser,
      });

      const response = await app.inject({
        method: 'POST',
        url: '/api/v1/auth/register',
        payload: testUser,
      });

      expect(response.statusCode).toBe(409);
    });

    it('should validate required fields', async () => {
      const response = await app.inject({
        method: 'POST',
        url: '/api/v1/auth/register',
        payload: { email: 'invalid' },
      });

      expect(response.statusCode).toBe(400);
    });
  });

  describe('POST /api/v1/auth/login', () => {
    it('should login with valid credentials', async () => {
      const response = await app.inject({
        method: 'POST',
        url: '/api/v1/auth/login',
        payload: {
          email: testUser.email,
          password: testUser.password,
        },
      });

      expect(response.statusCode).toBe(200);
      const body = JSON.parse(response.body);
      expect(body.accessToken).toBeDefined();
    });

    it('should reject invalid password', async () => {
      const response = await app.inject({
        method: 'POST',
        url: '/api/v1/auth/login',
        payload: {
          email: testUser.email,
          password: 'wrongpassword',
        },
      });

      expect(response.statusCode).toBe(401);
    });
  });
});
```

---

## 14. 🚀 DEPLOYMENT

<div align="center>

### Docker Configuration

</div>

```dockerfile
# apps/api/Dockerfile
FROM node:20-alpine AS base

WORKDIR /app

# Install dependencies
FROM base AS deps
COPY package*.json ./
RUN npm ci --only=production

# Build
FROM base AS builder
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

# Production
FROM base AS runner
WORKDIR /app

ENV NODE_ENV=production

RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nodejs

COPY --from=deps --chown=nodejs:nodejs /app/node_modules ./node_modules
COPY --from=builder --chown=nodejs:nodejs /app/dist ./dist

USER nodejs

EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD wget -qO- http://localhost:3000/health || exit 1

CMD ["node", "dist/server.js"]
```

### Environment Variables

```bash
# .env.example

# Server
PORT=3000
HOST=0.0.0.0
NODE_ENV=development

# Database
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/eco_db

# Redis
REDIS_URL=redis://localhost:6379

# JWT
JWT_SECRET=your-super-secret-jwt-key-min-32-chars
JWT_REFRESH_SECRET=your-super-secret-refresh-key-min-32-chars
JWT_EXPIRES_IN=15m
JWT_REFRESH_EXPIRES_IN=7d

# Security
COOKIE_SECRET=your-cookie-secret-key-min-32-chars

# CORS
CORS_ORIGINS=http://localhost:3000,http://localhost:3001

# Rate Limiting
RATE_LIMIT_MAX=100
RATE_LIMIT_WINDOW=1 minute

# Email
EMAIL_PROVIDER=resend
EMAIL_API_KEY=your-email-api-key
EMAIL_FROM=noreply@example.com

# Logging
LOG_LEVEL=info
```

---

<div align="center>

## 🏆 API APPLICATION DOCUMENTATION COMPLETE

### 1000+ Lines of Enterprise API Documentation

</div>
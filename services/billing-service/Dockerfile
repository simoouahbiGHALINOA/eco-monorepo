FROM oven/bun:latest

WORKDIR /app

# Copy root package files and lockfile for workspace resolution
COPY package.json bun.lock* ./

# Copy ALL workspace packages and services package.json files to resolve dependencies
# In a monorepo with Bun/Turbo, it's often easiest to copy the relevant parts of the tree
COPY packages/ ./packages/
COPY services/ ./services/

# Install dependencies from the root to handle workspace links
RUN bun install

# Copy the rest of the source code
COPY . .

# Set working directory to the service and build
WORKDIR /app/services/billing-service
RUN bun run build
RUN bunx prisma generate --schema=../../packages/database/prisma/schema.prisma

EXPOSE 6000

CMD ["bun", "run", "start"]

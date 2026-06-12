#!/bin/bash
set -e

echo "Generating Prisma Client..."
bunx prisma generate --schema=../../packages/database/prisma/schema.prisma

echo "Building application..."
# Use the provided build command or default to next build
if [ "$BUILD_COMMAND" ]; then
  eval $BUILD_COMMAND
else
  bun run build
fi

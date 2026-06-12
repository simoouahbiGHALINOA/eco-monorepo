import Fastify from 'fastify';
import cors from '@fastify/cors';
import { ServiceResponse } from '@eco/types';
import { PORTS } from '../../config/ports.js';
import path from 'path';
import * as dotenv from 'dotenv';

dotenv.config({ path: path.resolve(process.cwd(), '.env') });

const fastify = Fastify({
  logger: true,
});

const PORT = Number(process.env.PORT ?? '') || PORTS.gateway;

function isOriginAllowed(origin: string | undefined) {
  if (process.env.NODE_ENV === 'development') {
    if (!origin) return false;
    if (origin === 'http://localhost' || origin.startsWith('http://localhost:') || origin.startsWith('http://127.0.0.1:')) return true;
  }
  if (!origin) return false;
  if (origin.endsWith('.vercel.app')) return true;
  
  const allowedOrigins = process.env.ALLOWED_ORIGINS?.split(',') || [];
  return allowedOrigins.includes(origin);
}

async function start() {
  await fastify.register(cors, {
    origin: (origin, cb) => {
      if (isOriginAllowed(origin)) {
        cb(null, true);
      } else {
        cb(new Error('Not allowed by CORS'), false);
      }
    },
    credentials: true,
  });

  // Health Check
  fastify.get('/health', async () => {
    return { 
      status: 'ok', 
      timestamp: new Date().toISOString(),
      uptime: process.uptime() 
    };
  });

  // Basic Routing
  fastify.get('/', async () => {
    return { message: 'Welcome to the ECO API Gateway' };
  });

  // Example of using shared types
  fastify.get('/status', async (): Promise<ServiceResponse> => {
    return {
      success: true,
      data: { version: '0.0.1', environment: process.env.NODE_ENV || 'development' },
      message: 'API is operational'
    };
  });

  try {
    await fastify.listen({ port: PORT, host: '0.0.0.0' });
    console.log(`🚀 API Gateway running on http://localhost:${PORT}`);
  } catch (err) {
    fastify.log.error(err);
    process.exit(1);
  }
}

start();

import { z } from 'zod';

export interface MiddlewareResult {
  success: boolean;
  data?: any;
  error?: string;
}

export type Middleware = (
  request: any, 
  next: () => Promise<any>
) => Promise<MiddlewareResult | any>;

export class RequestValidator {
  private schemas: Map<string, z.ZodSchema> = new Map();

  registerSchema(path: string, schema: z.ZodSchema) {
    this.schemas.set(path, schema);
  }

  validate(path: string, body: any) {
    const schema = this.schemas.get(path);
    if (!schema) return { success: true };
    
    const result = schema.safeParse(body);
    if (!result.success) {
      return { success: false, error: result.error.message };
    }
    return { success: true, data: result.data };
  }
}

export class RateLimiter {
  private buckets: Map<string, { tokens: number; lastRefill: number }> = new Map();
  private readonly MAX_TOKENS = 100;
  private readonly REFILL_RATE = 10; // tokens per second

  isAllowed(key: string): boolean {
    const now = Date.now();
    const bucket = this.buckets.get(key) || { tokens: this.MAX_TOKENS, lastRefill: now };
    
    const elapsed = (now - bucket.lastRefill) / 1000;
    bucket.tokens = Math.min(this.MAX_TOKENS, bucket.tokens + elapsed * this.REFILL_RATE);
    bucket.lastRefill = now;

    if (bucket.tokens >= 1) {
      bucket.tokens -= 1;
      this.buckets.set(key, bucket);
      return true;
    }
    
    this.buckets.set(key, bucket);
    return false;
  }
}

export class InternalAuthMesh {
  private readonly SECRET = 'mesh-internal-secret-key';

  generateToken(serviceId: string): string {
    // Simplified internal token (in production use JWT/mTLS)
    return Buffer.from(`${serviceId}:${Date.now()}:${this.SECRET}`).toString('base64');
  }

  verifyToken(token: string): boolean {
    try {
      const decoded = Buffer.from(token, 'base64').toString();
      return decoded.includes(this.SECRET);
    } catch {
      return false;
    }
  }
}

export const requestValidator = new RequestValidator();
export const rateLimiter = new RateLimiter();
export const internalAuthMesh = new InternalAuthMesh();

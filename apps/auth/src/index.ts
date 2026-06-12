import Fastify from 'fastify';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcrypt';
import { User, ServiceResponse } from '@eco/types';
import prisma from '@eco/database';
import { RiskEngine } from './riskEngine';
import crypto from 'crypto';
import path from 'path';
import * as dotenv from 'dotenv';
import { PORTS } from '../../config/ports.js';

dotenv.config({ path: path.resolve(process.cwd(), '.env') });

const PORT = Number(process.env.PORT ?? '') || PORTS.auth;

const fastify = Fastify({ logger: true });
const JWT_SECRET = process.env.JWT_SECRET || 'super-secret-key';
const REFRESH_TOKEN_SECRET = process.env.REFRESH_TOKEN_SECRET || 'another-super-secret-key';

const ACCESS_TOKEN_EXPIRY = '15m';
const REFRESH_TOKEN_EXPIRY_DAYS = 7;
const MAX_SESSIONS_PER_USER = 5;

// Mock MFA Store (In production, use Redis or DB)
const mfaCodes = new Map<string, { code: string, expiresAt: number }>();

function generateRefreshToken() {
  return crypto.randomBytes(40).toString('hex');
}

async function createSession(userId: string, fingerprintId?: string) {
  // Concurrent Session Control: Limit active sessions
  const activeSessions = await prisma.session.count({
    where: { userId, isRevoked: false }
  });

  if (activeSessions >= MAX_SESSIONS_PER_USER) {
    // Revoke the oldest session
    const oldestSession = await prisma.session.findFirst({
      where: { userId, isRevoked: false },
      orderBy: { createdAt: 'asc' }
    });
    if (oldestSession) {
      await prisma.session.update({
        where: { id: oldestSession.id },
        data: { isRevoked: true }
      });
    }
  }

  const refreshToken = generateRefreshToken();
  const expiresAt = new Date();
  expiresAt.setDate(expiresAt.getDate() + REFRESH_TOKEN_EXPIRY_DAYS);

  return await prisma.session.create({
    data: {
      userId,
      refreshToken,
      expiresAt,
      deviceFingerprintId: fingerprintId
    }
  });
}

async function issueTokenPair(user: any, session: any) {
  const accessToken = jwt.sign(
    { userId: user.id, role: user.role, sessionId: session.id },
    JWT_SECRET,
    { expiresIn: ACCESS_TOKEN_EXPIRY }
  );

  return { accessToken, refreshToken: session.refreshToken };
}

async function start() {
  fastify.post('/auth/register', async (request, reply) => {
    const { email, username, password } = request.body as any;
    
    console.log(`[DEBUG-AUTH] Registration attempt: email=${email}, username=${username}`);
    
    try {
      const hashedPassword = await bcrypt.hash(password, 10);
      
      console.log(`[DEBUG-AUTH] Attempting to create user in database...`);
      const user = await prisma.user.create({
        data: { email, username, passwordHash: hashedPassword }
      });
      
      console.log(`[DEBUG-AUTH] User successfully created: ${user.id}`);
      
      // NATS Event Emission (Simulated/Future Implementation)
      try {
        console.log(`[DEBUG-AUTH] Triggering 'UserCreated' event for user: ${user.id}`);
        // If NATS was here, we'd wrap it in its own try-catch
      } catch (natsError: unknown) {
        if (natsError instanceof Error) {
          console.error(`[DEBUG-AUTH] Failed to emit 'UserCreated' event: ${natsError.stack}`);
        } else {
          console.error(`[DEBUG-AUTH] Failed to emit 'UserCreated' event: ${natsError}`);
        }
      }

      return reply.status(201).send({ success: true, userId: user.id });
    } catch (e: any) {
      console.error(`[DEBUG-AUTH] Registration failed: ${e.message}`);
      console.error(`[DEBUG-AUTH] Full Error Stack: ${e.stack}`);
      console.error(`[DEBUG-AUTH] Error Code: ${e.code}`);
      console.error(`[DEBUG-AUTH] Error Details:`, JSON.stringify(e, null, 2));
      
      if (e.code === 'P2002') {
        return reply.status(400).send({ success: false, error: 'User already exists' });
      }
      return reply.status(500).send({ 
        success: false, 
        error: 'Internal registration failure', 
        debug: process.env.NODE_ENV === 'development' ? e.message : undefined 
      });
    }
  });

  fastify.post('/auth/login', async (request, reply) => {
    const { email, password } = request.body as any;
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) return reply.status(401).send({ success: false, error: 'Invalid credentials' });

    const { fingerprint, userAgent, ipAddress } = RiskEngine.generateFingerprint(request);
    const knownDevices = await prisma.deviceFingerprint.findMany({
      where: { userId: user.id }
    });

    const risk = await RiskEngine.evaluateRisk(user.id, fingerprint, knownDevices);

    if (risk.action === 'DENY') {
      return reply.status(403).send({ 
        success: false, 
        error: 'Login denied due to high risk', 
        riskScore: risk.score, 
        factors: risk.factors 
      });
    }

    const device = await prisma.deviceFingerprint.upsert({
      where: { userId_fingerprint: { userId: user.id, fingerprint } },
      update: { lastUsedAt: new Date(), ipAddress, userAgent },
      create: { userId: user.id, fingerprint, userAgent, ipAddress, trustScore: risk.score < 40 ? 100 : 50 }
    });
  const session = await createSession(user.id);
    const { accessToken, refreshToken } = await issueTokenPair(user, session);

    return {
      success: true,
      accessToken,
      refreshToken,
      riskScore: risk.score,
      riskAction: risk.action,
      user: { id: user.id, email: user.email, role: user.role }
    };
  });

  fastify.post('/auth/mfa-verify', async (request, reply) => {
    const { code, mfaToken } = request.body as any;
    if (!mfaToken) return reply.status(400).send({ success: false, error: 'MFA token required' });

    try {
      const decoded = jwt.verify(mfaToken, JWT_SECRET) as any;
      if (decoded.purpose !== 'mfa_required') {
        return reply.status(400).send({ success: false, error: 'Invalid token purpose' });
      }

      const userId = decoded.userId;
      const storedMfa = mfaCodes.get(userId);
      if (!storedMfa || storedMfa.code !== code || Date.now() > storedMfa.expiresAt) {
        return reply.status(401).send({ success: false, error: 'Invalid or expired MFA code' });
      }

      mfaCodes.delete(userId);

      const user = await prisma.user.findUnique({ where: { id: userId } });
      if (!user) return reply.status(404).send({ success: false, error: 'User not found' });

      const session = await createSession(user.id);
      const { accessToken, refreshToken } = await issueTokenPair(user, session);

      return {
        success: true,
        accessToken,
        refreshToken,
        riskScore: decoded.riskScore,
        user: { id: user.id, role: user.role }
      };
    } catch (e) {
      return reply.status(401).send({ success: false, error: 'Invalid MFA session' });
    }
  });

  fastify.post('/auth/refresh', async (request, reply) => {
    const { refreshToken } = request.body as any;
    if (!refreshToken) return reply.status(400).send({ success: false, error: 'Refresh token required' });

    const session = await prisma.session.findUnique({
      where: { refreshToken },
      include: { user: true }
    });

    if (!session) {
      return reply.status(401).send({ success: false, error: 'Invalid refresh token' });
    }

    if (session.isRevoked || new Date() > session.expiresAt) {
      // RTR: If a revoked token is used, it's a potential replay attack.
      // Revoke all sessions for this user.
      await prisma.session.updateMany({
        where: { userId: session.userId },
        data: { isRevoked: true }
      });
      return reply.status(401).send({ success: false, error: 'Security alert: Session compromised. All sessions revoked.' });
    }

    // Revoke current refresh token (Rotation)
    await prisma.session.update({
      where: { id: session.id },
      data: { isRevoked: true }
    });

    // Issue new pair
    const newSession = await createSession(session.userId);
    const { accessToken, refreshToken: newRefreshToken } = await issueTokenPair(session.user, newSession);

    return {
      success: true,
      accessToken,
      refreshToken: newRefreshToken
    };
  });

  fastify.post('/auth/logout', async (request, reply) => {
    const token = request.headers.authorization?.replace('Bearer ', '');
    if (!token) return reply.status(401).send({ success: false, error: 'Missing token' });

    try {
      const decoded = jwt.verify(token, JWT_SECRET) as any;
      if (!decoded.sessionId) {
        return reply.status(400).send({ success: false, error: 'Token does not contain session information' });
      }

      await prisma.session.update({
        where: { id: decoded.sessionId },
        data: { isRevoked: true }
      });

      return { success: true, message: 'Logged out successfully' };
    } catch (e) {
      return reply.status(401).send({ success: false, error: 'Invalid token' });
    }
  });

  fastify.get('/auth/verify', async (request, reply) => {
    const token = request.headers.authorization?.replace('Bearer ', '');
    if (!token) return reply.status(401).send({ success: false, error: 'Missing token' });

    try {
      const decoded = jwt.verify(token, JWT_SECRET) as any;
      
      if (decoded.sessionId) {
        const session = await prisma.session.findUnique({
          where: { id: decoded.sessionId }
        });
        if (!session || session.isRevoked || new Date() > session.expiresAt) {
          return reply.status(401).send({ success: false, error: 'Session expired or revoked' });
        }
      }

      return { success: true, user: decoded };
    } catch (e) {
      return reply.status(401).send({ success: false, error: 'Invalid token' });
    }
  });

  try {
    await fastify.listen({ port: PORT, host: '0.0.0.0' });
    console.log(`🔐 Auth Service running on http://localhost:${PORT}`);
  } catch (err) {
    fastify.log.error(err);
    process.exit(1);
  }
}

start();

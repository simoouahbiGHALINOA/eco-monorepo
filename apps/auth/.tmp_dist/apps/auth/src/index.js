import Fastify from 'fastify';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcrypt';
import prisma from '@eco/database';
import { RiskEngine } from './riskEngine.ts';
import crypto from 'crypto';
import { PORTS } from '../../config/ports.js';
const PORT = Number(process.env.PORT ?? '') || PORTS.auth;
const fastify = Fastify({ logger: true });
const JWT_SECRET = process.env.JWT_SECRET || 'super-secret-key';
const REFRESH_TOKEN_SECRET = process.env.REFRESH_TOKEN_SECRET || 'another-super-secret-key';
const ACCESS_TOKEN_EXPIRY = '15m';
const REFRESH_TOKEN_EXPIRY_DAYS = 7;
const MAX_SESSIONS_PER_USER = 5;
// Mock MFA Store (In production, use Redis or DB)
const mfaCodes = new Map();
function generateRefreshToken() {
    return crypto.randomBytes(40).toString('hex');
}
async function createSession(userId, fingerprintId) {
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
async function issueTokenPair(user, session) {
    const accessToken = jwt.sign({ userId: user.id, role: user.role, sessionId: session.id }, JWT_SECRET, { expiresIn: ACCESS_TOKEN_EXPIRY });
    return { accessToken, refreshToken: session.refreshToken };
}
async function start() {
    fastify.post('/auth/register', async (request, reply) => {
        const { email, username, password } = request.body;
        const hashedPassword = await bcrypt.hash(password, 10);
        try {
            const user = await prisma.user.create({
                data: { email, username }
            });
            return { success: true, userId: user.id };
        }
        catch (e) {
            return reply.status(400).send({ success: false, error: 'User already exists' });
        }
    });
    fastify.post('/auth/login', async (request, reply) => {
        const { email, password } = request.body;
        const user = await prisma.user.findUnique({ where: { email } });
        if (!user)
            return reply.status(401).send({ success: false, error: 'Invalid credentials' });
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
        if (risk.action === 'CHALLENGE') {
            const mfaToken = jwt.sign({ userId: user.id, role: user.role, riskScore: risk.score, purpose: 'mfa_required' }, JWT_SECRET, { expiresIn: '15m' });
            const mockCode = Math.floor(100000 + Math.random() * 900000).toString();
            mfaCodes.set(user.id, { code: mockCode, expiresAt: Date.now() + 5 * 60 * 1000 });
            console.log(`[MFA Simulation] Code for ${user.email}: ${mockCode}`);
            return {
                success: true,
                mfaRequired: true,
                mfaToken,
                riskScore: risk.score,
                riskAction: risk.action,
                user: { id: user.id, email: user.email, role: user.role }
            };
        }
        const session = await createSession(user.id, device.id);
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
        const { code, mfaToken } = request.body;
        if (!mfaToken)
            return reply.status(400).send({ success: false, error: 'MFA token required' });
        try {
            const decoded = jwt.verify(mfaToken, JWT_SECRET);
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
            if (!user)
                return reply.status(404).send({ success: false, error: 'User not found' });
            const session = await createSession(user.id);
            const { accessToken, refreshToken } = await issueTokenPair(user, session);
            return {
                success: true,
                accessToken,
                refreshToken,
                riskScore: decoded.riskScore,
                user: { id: user.id, role: user.role }
            };
        }
        catch (e) {
            return reply.status(401).send({ success: false, error: 'Invalid MFA session' });
        }
    });
    fastify.post('/auth/refresh', async (request, reply) => {
        const { refreshToken } = request.body;
        if (!refreshToken)
            return reply.status(400).send({ success: false, error: 'Refresh token required' });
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
        const newSession = await createSession(session.userId, session.deviceFingerprintId ?? undefined);
        const { accessToken, refreshToken: newRefreshToken } = await issueTokenPair(session.user, newSession);
        return {
            success: true,
            accessToken,
            refreshToken: newRefreshToken
        };
    });
    fastify.post('/auth/logout', async (request, reply) => {
        const token = request.headers.authorization?.replace('Bearer ', '');
        if (!token)
            return reply.status(401).send({ success: false, error: 'Missing token' });
        try {
            const decoded = jwt.verify(token, JWT_SECRET);
            if (!decoded.sessionId) {
                return reply.status(400).send({ success: false, error: 'Token does not contain session information' });
            }
            await prisma.session.update({
                where: { id: decoded.sessionId },
                data: { isRevoked: true }
            });
            return { success: true, message: 'Logged out successfully' };
        }
        catch (e) {
            return reply.status(401).send({ success: false, error: 'Invalid token' });
        }
    });
    fastify.get('/auth/verify', async (request, reply) => {
        const token = request.headers.authorization?.replace('Bearer ', '');
        if (!token)
            return reply.status(401).send({ success: false, error: 'Missing token' });
        try {
            const decoded = jwt.verify(token, JWT_SECRET);
            if (decoded.sessionId) {
                const session = await prisma.session.findUnique({
                    where: { id: decoded.sessionId }
                });
                if (!session || session.isRevoked || new Date() > session.expiresAt) {
                    return reply.status(401).send({ success: false, error: 'Session expired or revoked' });
                }
            }
            return { success: true, user: decoded };
        }
        catch (e) {
            return reply.status(401).send({ success: false, error: 'Invalid token' });
        }
    });
    try {
        await fastify.listen({ port: PORT, host: '0.0.0.0' });
        console.log(`🔐 Auth Service running on http://localhost:${PORT}`);
    }
    catch (err) {
        fastify.log.error(err);
        process.exit(1);
    }
}
start();

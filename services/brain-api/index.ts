import express from 'express';
import cors from 'cors';
import { Brain, eventOS } from '@eco/brain';
import * as crypto from 'crypto';
import { initObservability } from './otel.js';
import { ObservabilityLayer } from '@eco/brain/observability-layer';
import { RBACEngine } from '@eco/security';
import { OrgRole, Organization, OrganizationMember } from '@eco/contracts/tenant/org-rbac';
import { SubscriptionTier as BillingTier } from '@eco/contracts';
import { PORTS } from '../../apps/config/ports.js';
import { billingEngine } from './billing-engine.js';

const app = express();

function isOriginAllowed(origin: string | undefined) {
  if (!origin) return false;
  if (origin === 'http://localhost' || origin.startsWith('http://localhost:')) return true;
  if (origin.endsWith('.vercel.app')) return true;
  
  const allowedOrigins = process.env.ALLOWED_ORIGINS?.split(',') || [];
  return allowedOrigins.includes(origin);
}

app.use(cors({
  origin: (origin, callback) => {
    if (isOriginAllowed(origin)) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true
}));
app.use(express.json());

const PORT = Number(process.env.BRAIN_API_PORT ?? process.env.PORT ?? '') || PORTS.brain;
const PORT_SOURCE = process.env.BRAIN_API_PORT ? 'BRAIN_API_PORT' : process.env.PORT ? 'PORT' : 'default';
const obs = ObservabilityLayer.getInstance();

// In-memory store for demo purposes. In production, this would be in a DB.
const orgs: Map<string, Organization> = new Map();
const members: Map<string, OrganizationMember[]> = new Map();

// Helper to get user role in organization
function getUserRole(userId: string, tenantId: string): OrgRole {
  const orgMembers = members.get(tenantId) || [];
  const member = orgMembers.find(m => m.userId === userId);
  return member ? member.role : 'Viewer'; // Default to Viewer
}

// Middleware for Trace and Request propagation
app.use((req, res, next) => {
  const requestId = typeof req.headers['x-request-id'] === 'string' ? req.headers['x-request-id'] : (Array.isArray(req.headers['x-request-id']) ? req.headers['x-request-id'][0] : crypto.randomUUID());
  const tenantId = typeof req.headers['x-tenant-id'] === 'string' ? req.headers['x-tenant-id'] : (Array.isArray(req.headers['x-tenant-id']) ? req.headers['x-tenant-id'][0] : (req.body as any)?.tenantId || 'default-tenant');
  const userId = typeof req.headers['x-user-id'] === 'string' ? req.headers['x-user-id'] : (Array.isArray(req.headers['x-user-id']) ? req.headers['x-user-id'][0] : (req.body as any)?.userId || 'default-user');

  req.headers['x-request-id'] = requestId;
  
  obs.log('info', `Incoming request: ${req.method} ${req.url}`, { 
    requestId, 
    tenantId, 
    userId,
    ip: req.ip 
  });

  next();
});

// Initialize Brain with a basic kernel configuration
let brain: Brain;

async function startServer() {
  try {
    await initObservability();
    
    const natsUrl = process.env.NATS_URL || 'nats://localhost:4222';
    console.log(`[API] Connecting to NATS at ${natsUrl}...`);
    
    try {
      await eventOS.connect(natsUrl);
      console.log('[API] Waiting for EventOS to be ready...');
      await eventOS.waitUntilReady();
      console.log('[API] Successfully connected and ready: EventOS');
    } catch (error) {
      console.warn('[API] NATS connection failed. Server will start without EventOS connectivity. Some features may be unavailable.', error);
    }
    
    brain = new Brain({
      initialResources: {
        cpu: 100,
        gpu: 100,
        memory: 1024
      }
    });
  } catch (error) {
    console.error('[API] Failed to initialize boot sequence:', error);
    // Non-fatal, continue to start server
  }
  

  const server = app.listen(PORT, '0.0.0.0', () => {
    console.log(`Brain API Server running on http://localhost:${PORT} (${PORT_SOURCE})`);
  });

  server.on('error', (error: NodeJS.ErrnoException) => {
    if (error.code === 'EADDRINUSE') {
      console.error(`[API] Port ${PORT} is already in use. Set BRAIN_API_PORT or PORT to an available port and restart.`);
      process.exit(1);
    }
    console.error('[API] Server failed to start:', error);
    process.exit(1);
  });
}

// --- RBAC Protected Endpoints ---

app.post('/api/brain/execute', async (req, res) => {
  try {
    const { text, context, tenantId, userId } = req.body;
    const requestId = typeof req.headers['x-request-id'] === 'string' ? req.headers['x-request-id'] : (Array.isArray(req.headers['x-request-id']) ? req.headers['x-request-id'][0] : undefined);

    if (!text) return res.status(400).json({ error: 'Text input is required' });
    if (!brain) return res.status(503).json({ error: 'Brain engine is not yet initialized' });

    // RBAC Check: Require agent:execute
    const role = getUserRole(userId || 'default-user', tenantId || 'default-tenant');
    await RBACEngine.guard(role, 'agent:execute');

    // Quota Check: Verify if tenant has tokens
    const org = orgs.get(tenantId || 'default-tenant');
    const tier = org?.plan || 'free';
    const quotaCheck = await billingEngine.checkQuota(tenantId || 'default-tenant', tier, 'tokens');
    
    if (!quotaCheck.allowed) {
      return res.status(quotaCheck.statusCode || 402).json({ 
        success: false, 
        error: quotaCheck.reason || 'Quota exceeded' 
      });
    }

    obs.log('info', `Processing brain execution request`, { 
      text, 
      tenantId: tenantId || 'default-tenant', 
      userId: userId || 'default-user', 
      requestId 
    });
    
    await eventOS.publish('brain.request', {
      requestId,
      text,
      context,
      tenantId: tenantId || 'default-tenant',
      userId: userId || 'default-user'
    }, {
      source: 'brain-api',
      operation: 'execute',
      requestId
    });

    const result = await brain.processRequest(text, { ...context, tenantId, userId });
    
    res.json({
      success: true,
      data: result,
      requestId
    });
  } catch (error: any) {
    if (error.message.startsWith('Forbidden:')) {
      return res.status(403).json({ success: false, error: error.message });
    }
    obs.log('error', `Error processing brain request: ${error.message}`, { error });
    res.status(500).json({ 
      success: false, 
      error: error.message || 'Internal Server Error' 
    });
  }
});

// --- Organization Management API ---

app.post('/api/org/create', async (req, res) => {
  try {
    const { name, slug, userId, tenantId } = req.body;
    if (!name || !slug) return res.status(400).json({ error: 'Name and slug are required' });

    const orgId = crypto.randomUUID();
    const newOrg: Organization = {
      id: orgId,
      name,
      slug,
      ownerId: userId || 'default-user',
      plan: 'free',
      createdAt: new Date(),
      updatedAt: new Date(),
      settings: {}
    };

    orgs.set(orgId, newOrg);
    
    // Assign owner role
    const orgMembers: OrganizationMember[] = [{
      organizationId: orgId,
      userId: userId || 'default-user',
      role: 'Owner',
      joinedAt: new Date()
    }];
    members.set(orgId, orgMembers);

    res.json({ success: true, data: newOrg });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.post('/api/org/subscription/upgrade', async (req, res) => {
  try {
    const { tenantId, plan } = req.body;
    if (!tenantId || !plan) return res.status(400).json({ error: 'TenantId and plan are required' });

    const org = orgs.get(tenantId);
    if (!org) return res.status(404).json({ error: 'Organization not found' });

    if (!['free', 'pro', 'enterprise'].includes(plan)) {
      return res.status(400).json({ error: 'Invalid subscription plan' });
    }

    org.plan = plan as BillingTier;
    org.updatedAt = new Date();
    orgs.set(tenantId, org);

    res.json({ 
      success: true, 
      message: `Subscription upgraded to ${plan}`, 
      data: org 
    });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.post('/api/org/members/invite', async (req, res) => {
  try {
    const { orgId, userId, role, adminUserId, adminTenantId } = req.body;
    
    // Check if admin has permission to manage members
    const adminRole = getUserRole(adminUserId, adminTenantId);
    await RBACEngine.guard(adminRole, 'member:manage');

    const orgMembers = members.get(orgId) || [];
    orgMembers.push({
      organizationId: orgId,
      userId,
      role,
      joinedAt: new Date()
    });
    members.set(orgId, orgMembers);

    res.json({ success: true, message: `User ${userId} invited with role ${role}` });
  } catch (error: any) {
    if (error.message.startsWith('Forbidden:')) {
      return res.status(403).json({ success: false, error: error.message });
    }
    res.status(500).json({ success: false, error: error.message });
  }
});

app.get('/api/org/me', async (req, res) => {
  const userId = typeof req.headers['x-user-id'] === 'string' ? req.headers['x-user-id'] : (Array.isArray(req.headers['x-user-id']) ? req.headers['x-user-id'][0] : 'default-user');
  const tenantId = typeof req.headers['x-tenant-id'] === 'string' ? req.headers['x-tenant-id'] : (Array.isArray(req.headers['x-tenant-id']) ? req.headers['x-tenant-id'][0] : 'default-tenant');
  
  const role = getUserRole(userId, tenantId);
  res.json({ success: true, data: { userId, tenantId, role } });
});

app.post('/api/brain/orchestrate', async (req, res) => {
  try {
    const { goal, tenantId, userId } = req.body;
    const requestId = typeof req.headers['x-request-id'] === 'string' ? req.headers['x-request-id'] : (Array.isArray(req.headers['x-request-id']) ? req.headers['x-request-id'][0] : undefined);
    if (!goal) return res.status(400).json({ error: 'Goal is required' });

    // RBAC Check: Require agent:execute (or orchestrate)
    const role = getUserRole(userId || 'default-user', tenantId || 'default-tenant');
    await RBACEngine.guard(role, 'agent:execute');

    // Quota Check: Verify if tenant has agent slots
    const org = orgs.get(tenantId || 'default-tenant');
    const tier = org?.plan || 'free';
    const quotaCheck = await billingEngine.checkQuota(tenantId || 'default-tenant', tier, 'agents');
    
    if (!quotaCheck.allowed) {
      return res.status(quotaCheck.statusCode || 402).json({ 
        success: false, 
        error: quotaCheck.reason || 'Quota exceeded' 
      });
    }

    obs.log('info', `Triggering orchestration`, { goal, tenantId, userId, requestId });

    await eventOS.publish('brain.orchestrate', {
      goal,
      tenantId: tenantId || 'default-tenant',
      userId: userId || 'default-user',
      requestId
    }, {
      source: 'brain-api',
      operation: 'orchestrate',
      requestId
    });

    res.json({ success: true, message: 'Orchestration triggered' });
  } catch (error: any) {
    if (error.message.startsWith('Forbidden:')) {
      return res.status(403).json({ success: false, error: error.message });
    }
    obs.log('error', `Error triggering orchestration: ${error.message}`, { error });
    res.status(500).json({ success: false, error: error.message });
  }
});

app.get('/api/brain/agents', async (req, res) => {
  res.json({
    success: true,
    data: [
      { id: 'orchestrator', name: 'System Orchestrator', role: 'Coordinator', status: 'active', load: '12%' },
      { id: 'knowledge-sieve', name: 'Knowledge Sieve', role: 'RAG Specialist', status: 'idle', load: '0%' },
      { id: 'code-gen', name: 'Code Architect', role: 'Developer', status: 'busy', load: '85%' },
      { id: 'reasoner', name: 'Logic Engine', role: 'Reasoning', status: 'active', load: '45%' },
    ]
  });
});

app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

startServer();

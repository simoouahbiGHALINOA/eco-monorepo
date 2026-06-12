import { 
  eventOS, 
  permissionEngine, 
  tenantManager, 
  aiOrchestrator,
  identityMesh,
  internalEncryptionMesh,
  zeroTrustGateway,
  ObservabilityLayer,
  RequestContext
} from './index.js';
import { serviceMesh } from './service-mesh.js';
import { rateLimiter, requestValidator, internalAuthMesh } from './mesh-utils.js';
import { UserIdentity } from './types.js';

export interface RouteConfig {
  path: string;
  service: string;
  requiredPermission: string;
  method: 'GET' | 'POST' | 'PUT' | 'DELETE';
}

export class GatewayBrain {
  private routingTable: RouteConfig[] = [
    { path: '/api/ai/chat', service: 'ai-worker', requiredPermission: 'ai.chat', method: 'POST' },
    { path: '/api/search', service: 'search-service', requiredPermission: 'search.read', method: 'GET' },
    { path: '/api/payments', service: 'payments-service', requiredPermission: 'payment.manage', method: 'POST' },
  ];

  private middlewarePipeline: Array<(req: any, next: () => Promise<any>) => Promise<any>> = [];

  constructor() {
    this.setupDefaultMiddleware();
  }

  private setupDefaultMiddleware() {
    // Zero-Trust Gateway Middleware
    this.middlewarePipeline.push(async (req, next) => {
      try {
        const identity = await zeroTrustGateway.verifyRequest({
          token: req.headers['authorization'],
          deviceHealth: req.deviceHealth || { isSecure: true }, // Mocked
          context: { ...req.context, ip: req.headers['x-forwarded-for'] },
          action: req.requiredPermission || 'system.access',
          resource: req.path
        });
        req.user = identity;
        return next();
      } catch (error: any) {
        throw new Error(`Zero-Trust Violation: ${error.message}`);
      }
    });

    // Rate Limiting Middleware
    this.middlewarePipeline.push(async (req, next) => {
      const clientIp = req.headers['x-forwarded-for'] || 'unknown';
      if (!rateLimiter.isAllowed(clientIp)) {
        throw new Error('Rate limit exceeded');
      }
      return next();
    });

    // Validation Middleware
    this.middlewarePipeline.push(async (req, next) => {
      const validation = requestValidator.validate(req.path, req.body);
      if (!validation.success) {
        throw new Error(`Validation failed: ${validation.error}`);
      }
      return next();
    });
  }

  async handleRequest(
    request: RequestContext
  ) {
    const { path, method, headers } = request;

    // --- Observability: Trace Injection ---
    const obs = ObservabilityLayer.getInstance();
    const traceContext = obs.createTraceContext();
    request.traceId = traceContext.traceId;
    request.spanId = traceContext.spanId;
    // --------------------------------------

    // Resolve route first to get required permissions for Zero-Trust
    const route = this.routingTable.find(r => r.path === path && r.method === method);
    if (!route) throw new Error('Route not found');
    
    request.requiredPermission = route.requiredPermission;

    // 1. Middleware Pipeline Execution
    let pipelineIndex = 0;
    const executeNext = async () => {
      if (pipelineIndex < this.middlewarePipeline.length) {
        const middleware = this.middlewarePipeline[pipelineIndex++];
        return await middleware(request, executeNext);
      }
      return await this.processRequest(request, route);
    };

    try {
      const result = await executeNext();
      await obs.log('info', `Request successfully processed: ${method} ${path}`, {
        type: 'trace',
        traceId: request.traceId,
        service: 'GatewayBrain',
        payload: { route: route?.service }
      });
      return result;
    } catch (error: any) {
      await obs.log('error', `Request failed: ${error.message}`, {
        type: 'trace',
        traceId: request.traceId,
        service: 'GatewayBrain',
        payload: { error: error }
      });
      throw error;
    }
  }

  private async processRequest(request: RequestContext, route: RouteConfig) {
    const { path, method, headers, user } = request;

    // 1. Tenant Resolution
    const tenantId = headers['x-tenant-id'];
    if (!tenantId) throw new Error('Missing tenant identifier');
    const tenant = await tenantManager.resolveTenant(tenantId);

    // 2. Service Mesh Routing & Dispatch
    try {
      const instance = await serviceMesh.route(route.service);
      
      // Internal API Encryption Mesh
      const payload = JSON.stringify(request.body);
      const encryptedPayload = await internalEncryptionMesh.encrypt(payload, route.service);
      
      // Attach Internal Auth Token for service-to-service security
      const internalToken = internalAuthMesh.generateToken('gateway-brain');
      const secureHeaders = { 
        ...headers, 
        'x-internal-auth': internalToken,
        'x-encrypted-payload': 'true'
      };

      console.log(`Routing secure request to ${route.service} at ${instance.address}:${instance.port} for tenant ${tenantId}`);
      
      if (route.service === 'ai-worker') {
        const result = await aiOrchestrator.execute({
          prompt: request.body.prompt,
          model: 'gpt-4',
          temperature: 0.7,
          maxTokens: 1000
        }, tenantId);
        await serviceMesh.reportSuccess(route.service);
        return result;
      }

      await serviceMesh.reportSuccess(route.service);
      return { status: 'success', service: route.service, instance: instance.id, data: {} };
    } catch (error: any) {
      await serviceMesh.reportFailure(route.service);
      throw error;
    }
  }
}

export const gatewayBrain = new GatewayBrain();

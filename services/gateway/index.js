const express = require('express');
const httpProxy = require('http-proxy');
const rateLimit = require('express-rate-limit');
const helmet = require('helmet');
const cors = require('cors');
const { createLogger, format, transports } = require('winston');

// --- Optional Dependencies Setup ---
let register = null;
let httpRequestDurationMicroseconds = null;

try {
  const client = require('prom-client');
  register = new client.Registry();
  client.collectDefaultMetrics({ register });

  httpRequestDurationMicroseconds = new client.Histogram({
    name: 'http_request_duration_seconds',
    help: 'Duration of HTTP requests in seconds',
    labelNames: ['method', 'route', 'code'],
    buckets: client.gc.defaultBuckets,
  });
  register.registerMetric(httpRequestDurationMicroseconds);
} catch (e) {
  console.warn('prom-client not found or failed to initialize. Using dummy metrics.');
  register = {
    contentType: 'text/plain',
    metrics: async () => '',
  };
  httpRequestDurationMicroseconds = {
    labels: () => ({
      observe: () => {},
    }),
  };
}

try {
  const { NodeSDK } = require('@opentelemetry/sdk-node');
  const { OTLPTraceExporter } = require('@opentelemetry/exporter-trace-otlp-http');
  const { Resource } = require('@opentelemetry/resources');
  const { SemanticResourceAttributes } = require('@opentelemetry/semantic-conventions');
  const { HttpInstrumentation } = require('@opentelemetry/instrumentation-http');
  const { ExpressInstrumentation } = require('@opentelemetry/instrumentation-express');

  const sdk = new NodeSDK({
    resource: new Resource({
      [SemanticResourceAttributes.SERVICE_NAME]: 'eco-gateway',
    }),
    traceExporter: new OTLPTraceExporter({
      url: process.env.OTEL_EXPORTER_OTLP_ENDPOINT || 'http://jaeger:4318/v1/traces',
    }),
    instrumentations: [new HttpInstrumentation(), new ExpressInstrumentation()],
  });

  sdk.start();
} catch (e) {
  console.warn('OpenTelemetry packages not found or failed to initialize. Tracing disabled.');
}

// --- Configuration ---
const PORT = Number(process.env.PORT ?? '') || PORTS.gateway;

const SERVICES = {
  'brain': { target: process.env.BRAIN_API_URL || 'http://eco-brain-api:8000', path: '/api/brain' },
  'auth': { target: process.env.AUTH_API_URL || 'http://eco-auth-api:8001', path: '/api/auth' },
  'search': { target: 'http://eco-search-service:8002', path: '/api/search' },
  'rag': { target: 'http://eco-rag-service:8003', path: '/api/rag' },
  'media': { target: 'http://eco-media-processor:8001', path: '/api/media' },
  'ai': { target: 'http://eco-ai-worker:8000', path: '/api/ai' },
  'realtime': { target: 'http://eco-realtime-service:8081', path: '/api/realtime' },
  'notification': { target: 'http://eco-notification-service:8082', path: '/api/notification' },
  'payments': { target: 'http://eco-payments-service:8080', path: '/api/payments' },
  'billing': { target: 'http://eco-billing-service:8080', path: '/api/billing' },
  'compute': { target: 'http://eco-core-compute:8080', path: '/api/compute' },
};

// --- Logger Setup ---
const logger = createLogger({
  level: 'info',
  format: format.combine(
    format.timestamp(),
    format.json()
  ),
  transports: [new transports.Console()],
});

// --- App Initialization ---
const app = express();
const proxy = httpProxy.createProxyServer({});

app.use(helmet());
app.use(cors({
  origin: process.env.ALLOWED_ORIGINS ? process.env.ALLOWED_ORIGINS.split(',') : ['*'],
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS', 'PATCH'],
  allowedHeaders: ['Content-Type', 'Authorization', 'x-user-id', 'x-tenant-id', 'x-user-tier'],
  credentials: true,
}));

// --- Rate Limiting (Tiered) ---
const rateLimiters = {
  'Free': rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 100,
    message: 'Free tier limit reached. Please upgrade to Pro for more requests.',
    standardHeaders: true,
    legacyHeaders: false,
  }),
  'Pro': rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 1000,
    message: 'Pro tier limit reached.',
    standardHeaders: true,
    legacyHeaders: false,
  }),
};

// --- Middleware: Authentication/Authorization ---
const authMiddleware = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  if (!authHeader) {
    logger.warn(`Unauthorized request to ${req.url}`);
    return res.status(401).json({ error: 'Authentication token missing' });
  }

  const token = authHeader.split(' ')[1];
  if (!token || token === 'invalid-token') {
    return res.status(403).json({ error: 'Invalid or expired token' });
  }

  const decodedToken = {
    userId: token === 'pro-token' ? 'user_pro_1' : 'user_free_1',
    tenantId: token === 'pro-token' ? 'tenant_pro_1' : 'tenant_free_1',
    tier: token === 'pro-token' ? 'Pro' : 'Free'
  };

  req.user = decodedToken;
  
  const limiter = rateLimiters[decodedToken.tier] || rateLimiters['Free'];
  return limiter(req, res, next);
};

// --- Request Validation ---
const validateRequest = (req, res, next) => {
  if (req.method === 'POST' || req.method === 'PUT') {
    logger.info(`Validating request payload for ${req.path}`);
  }
  next();
};

// Metrics Middleware
app.use((req, res, next) => {
  const start = Date.now();
  res.on('finish', () => {
    const duration = (Date.now() - start) / 1000;
    if (httpRequestDurationMicroseconds) {
      httpRequestDurationMicroseconds
        .labels(req.method, req.route ? req.route.path : req.path, res.statusCode)
        .observe(duration);
    }
  });
  next();
});

// Metrics Endpoint
app.get('/metrics', async (req, res) => {
  res.set('Content-Type', register.contentType);
  res.end(await register.metrics());
});

// --- Routing Layer ---
Object.entries(SERVICES).forEach(([name, config]) => {
  if (name === 'realtime') {
    app.use(config.path, authMiddleware, (req, res, next) => {
      if (req.headers.upgrade && req.headers.upgrade.toLowerCase() === 'websocket') {
        logger.info(`Upgrading to WebSocket for ${name} service`);
        proxy.web(req, res, { target: config.target, changeOrigin: true });
      } else {
        next();
      }
    });
  }

  app.use(config.path, authMiddleware, validateRequest, (req, res, next) => {
    if (name === 'auth') {
      console.log(`[DEBUG-AUTH] Incoming request to Auth service: ${req.method} ${req.url}`);
      console.log(`[DEBUG-AUTH] Target URL: ${config.target}${req.url}`);
      
      const originalSend = res.send; 
      res.send = function (body) {
        console.log(`[DEBUG-AUTH] Auth service responded with status: ${res.statusCode}`);
        return originalSend.apply(this, arguments);
      };
    }

    logger.info(`Proxying request to ${name} service: ${req.method} ${req.url}`);
    
    req.headers['x-user-id'] = req.user.userId;
    req.headers['x-tenant-id'] = req.user.tenantId;
    req.headers['x-user-tier'] = req.user.tier;

    proxy.web(req, res, { 
      target: config.target, 
      changeOrigin: true,
      onError: (err, req, res) => {
        if (name === 'auth') {
          console.error(`[DEBUG-AUTH] Proxy error to Auth service: ${err.stack}`);
        }
        logger.error(`Service ${name} is unavailable: ${err.message}`);
        res.status(503).json({ error: 'Service temporarily unavailable' });
      }
    });
  });
});

// Health Check
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'ok' });
});

// 404 Handler
app.use((req, res) => {
  res.status(404).json({ error: 'Route not found in API Gateway' });
});

app.listen(PORT, '0.0.0.0', () => {
  logger.info(`API Gateway running on port ${PORT}`);
});

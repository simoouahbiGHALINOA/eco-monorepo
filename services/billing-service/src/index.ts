import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import logger from './logger';
import billingRoutes from './routes';
import { PORTS } from '../../../apps/config/ports.js';

const app = express();
const PORT = Number(process.env.PORT ?? '') || PORTS.billing;

function isOriginAllowed(origin: string | undefined) {
  if (!origin) return false;
  if (origin === 'http://localhost' || origin.startsWith('http://localhost:')) return true;
  if (origin.endsWith('.vercel.app')) return true;
  
  const allowedOrigins = process.env.ALLOWED_ORIGINS?.split(',') || [];
  return allowedOrigins.includes(origin);
}

app.use(helmet());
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

// Stripe webhooks require the raw body to verify the signature
app.post('/api/billing/webhook', express.raw({ type: 'application/json' }), (req, res, next) => {
  // We manually call the webhook handler here or pass it to the router
  // For simplicity in this architecture, we'll use a separate route handler
  billingRoutes(req, res, next);
});

app.use(express.json());

// All other billing routes
app.use('/api/billing', billingRoutes);

app.get('/health', (req, res) => {
  res.status(200).json({ status: 'UP', service: 'billing-service' });
});

const startServer = async () => {
  try {
    app.listen(PORT, '0.0.0.0', () => {
      logger.info(`Billing Service running on port ${PORT}`);
    });
  } catch (error) {
    logger.error('Failed to start Billing Service:', error);
    process.exit(1);
  }
};

startServer();

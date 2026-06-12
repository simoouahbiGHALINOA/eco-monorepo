import { Router } from 'express';
import * as billingController from './controllers/billing.controller';
import * as webhookController from './controllers/webhook.controller';

const router = Router();

// Webhook must be on a raw body route, handled in index.ts
router.post('/webhook', webhookController.handleWebhook);

// Billing endpoints
router.post('/checkout', billingController.createCheckoutSession);
router.get('/status/:userId', billingController.getSubscriptionStatus);
router.post('/cancel/:userId', billingController.cancelSubscription);

export default router;

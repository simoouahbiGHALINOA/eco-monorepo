import { Request, Response } from 'express';
import stripe from '../stripe';
import prisma from '../db';
import logger from '../logger';
import Stripe from 'stripe';

export const handleWebhook = async (req: Request, res: Response) => {
  const sig = req.headers['stripe-signature'] as string;
  let event;

  try {
    event = stripe.webhooks.constructEvent(
      req.body,
      sig,
      process.env.STRIPE_WEBHOOK_SECRET || 'whsec_...'
    );
  } catch (err: any) {
    logger.error(`Webhook signature verification failed: ${err.message}`);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  logger.info(`Processing Stripe event: ${event.type}`);

  switch (event.type) {
    case 'checkout.session.completed': {
      const session = event.data.object as Stripe.Checkout.Session;
      const userId = session.client_reference_id;
      const stripeSubscriptionId = session.subscription as string;
      
      // Get subscription details from Stripe
      const subscription = await stripe.subscriptions.retrieve(stripeSubscriptionId);
      const planId = subscription.items.data[0].plan.id; // This is the Stripe Price ID, we map it to our internal plan_id

      // Map Stripe Price ID to internal Plan ID (simplified)
      // In a real system, you'd have a mapping table or a lookup
      const planMapping: Record<string, string> = {
        'price_pro_monthly': 'pro',
        'price_enterprise_monthly': 'enterprise',
      };
      const internalPlanId = planMapping[planId] || 'free';

      await prisma.subscription.upsert({
        where: { id: stripeSubscriptionId }, // Assuming stripeSubscriptionId is the ID or needs a custom where
        update: { 
          status: subscription.status, 
          planType: internalPlanId 
        },
        create: {
          userId: userId || 'unknown',
          planType: internalPlanId,
          status: subscription.status,
          startDate: new Date(),
          endDate: new Date(subscription.current_period_end * 1000),
        }
      });
      break;
    }

    case 'invoice.paid': {
      const invoice = event.data.object as Stripe.Invoice;
      const userId = invoice.customer as string; // Simplified: assuming customer ID is userId or mapped

      await prisma.invoice.create({
        data: {
          userId,
          amount: invoice.amount_paid / 100,
          status: 'paid',
          dueDate: new Date(), // MongoDB schema requires dueDate, using now() as a placeholder if not provided
        }
      });
      break;
    }

    case 'customer.subscription.deleted': {
      const subscription = event.data.object as Stripe.Subscription;
      await prisma.subscription.updateMany({
        where: { id: subscription.id }, 
        data: { status: 'canceled' }
      });
      break;
    }
  }

  res.json({ received: true });
};

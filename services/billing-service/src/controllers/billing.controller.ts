import { Request, Response } from 'express';
import stripe from '../stripe';
import prisma from '../db';
import logger from '../logger';

export const createCheckoutSession = async (req: Request, res: Response) => {
  try {
    const { userId, priceId } = req.body;

    if (!userId || !priceId) {
      return res.status(400).json({ error: 'userId and priceId are required' });
    }

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: [{ price: priceId, quantity: 1 }],
      mode: 'subscription',
      success_url: `${process.env.CLIENT_URL || 'http://localhost:3000'}/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${process.env.CLIENT_URL || 'http://localhost:3000'}/cancel`,
      customer_email: req.body.email,
      client_reference_id: userId,
      metadata: { userId },
    });

    res.json({ sessionId: session.id, url: session.url });
  } catch (error: any) {
    logger.error('Stripe Checkout Error:', error);
    res.status(500).json({ error: error.message });
  }
};

export const getSubscriptionStatus = async (req: Request, res: Response) => {
  try {
    const { userId } = req.params;
    const subscription = await prisma.subscription.findFirst({
      where: { userId },
    });

    if (!subscription) {
      return res.json({ status: 'free', plan: 'Free', features: [] });
    }

    res.json({
      ...subscription,
      plan_name: subscription.planType,
      features: [] // Plans table doesn't seem to exist in current schema, using empty list
    });
  } catch (error: any) {
    logger.error('Get Subscription Error:', error);
    res.status(500).json({ error: error.message });
  }
};

export const cancelSubscription = async (req: Request, res: Response) => {
  try {
    const { userId } = req.params;
    const subscription = await prisma.subscription.findFirst({
      where: { 
        userId, 
        status: 'active' 
      },
    });
    
    if (!subscription) {
      return res.status(404).json({ error: 'Active subscription not found' });
    }

    const subscriptionId = subscription.id;
    await stripe.subscriptions.update(subscriptionId, { cancel_at_period_end: true });

    await prisma.subscription.update({
      where: { id: subscriptionId },
      data: { status: 'canceled' }, // Using status instead of cancel_at_period_end as it's not in schema
    });

    res.json({ message: 'Subscription set to cancel at period end' });
  } catch (error: any) {
    logger.error('Cancel Subscription Error:', error);
    res.status(500).json({ error: error.message });
  }
};

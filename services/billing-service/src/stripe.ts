import Stripe from 'stripe';
import logger from './logger';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || 'sk_test_...', {
  apiVersion: '2023-10-16',
});

export default stripe;

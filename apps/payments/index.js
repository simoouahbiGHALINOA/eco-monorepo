const express = require('express');
const app = express();
app.use(express.json());

const PORT = process.env.PORT || 3002;

// Mock Stripe Integration
const mockStripe = {
  createPaymentIntent: async (amount, currency = 'usd') => {
    console.log(`[Stripe Mock] Creating payment intent for ${amount} ${currency}...`);
    return {
      id: `pi_${Math.random().toString(36).substr(2, 9)}`,
      amount,
      currency,
      status: 'requires_payment_method',
      client_secret: `secret_${Math.random().toString(36).substr(2, 16)}`
    };
  },
  confirmPayment: async (paymentIntentId) => {
    console.log(`[Stripe Mock] Confirming payment ${paymentIntentId}...`);
    return {
      id: paymentIntentId,
      status: 'succeeded'
    };
  }
};

app.get('/', (req, res) => {
  res.json({ status: 'online', service: 'payments-service' });
});

app.post('/checkout', async (req, res) => {
  const { amount, currency } = req.body;
  if (!amount) return res.status(400).json({ error: 'Amount is required' });

  try {
    const intent = await mockStripe.createPaymentIntent(amount, currency);
    res.json(intent);
  } catch (error) {
    res.status(500).json({ error: 'Payment processing failed' });
  }
});

app.post('/webhook', (req, res) => {
  console.log('[Stripe Webhook] Received event:', req.body);
  res.status(200).send('Event received');
});

app.listen(PORT, () => {
  console.log(`Payments service running on port ${PORT}`);
});

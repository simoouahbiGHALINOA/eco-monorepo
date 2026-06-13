import express from 'express';
const app = express();
const PORT = 6000;

app.get('/health', (req, res) => {
  res.status(200).json({ status: 'UP', service: 'minimal-billing-service' });
});

app.get('/', (req, res) => {
  res.send('Hello World from Minimal Billing Service');
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Minimal Billing Service running on port ${PORT}`);
});

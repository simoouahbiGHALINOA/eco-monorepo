const express = require('express');
const app = express();
app.use(express.json());

const PORT = process.env.PORT || 3001;

// Mock Data
const products = [
  { id: '1', name: 'AI Assistant Pro', price: 99.99, stock: 10 },
  { id: '2', name: 'Enterprise Cloud Suite', price: 499.99, stock: 5 },
];

const orders = [];

// Product Management
app.get('/products', (req, res) => {
  res.json(products);
});

app.get('/products/:id', (req, res) => {
  const product = products.find(p => p.id === req.params.id);
  if (!product) return res.status(404).json({ error: 'Product not found' });
  res.json(product);
});

// Order Management
app.post('/orders', (req, res) => {
  const { productId, quantity } = req.body;
  const product = products.find(p => p.id === productId);
  
  if (!product) return res.status(404).json({ error: 'Product not found' });
  if (product.stock < quantity) return res.status(400).json({ error: 'Insufficient stock' });

  const order = {
    id: `ord_${Date.now()}`,
    productId,
    quantity,
    total: product.price * quantity,
    status: 'pending',
    createdAt: new Date()
  };

  orders.push(order);
  res.status(201).json(order);
});

app.get('/orders/:id', (req, res) => {
  const order = orders.find(o => o.id === req.params.id);
  if (!order) return res.status(404).json({ error: 'Order not found' });
  res.json(order);
});

app.listen(PORT, () => {
  console.log(`Ecommerce service running on port ${PORT}`);
});

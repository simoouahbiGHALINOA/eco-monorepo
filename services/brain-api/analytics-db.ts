import { createClient } from '@clickhouse/client';

export const analyticsClient = createClient({
  url: process.env.CLICKHOUSE_HOST || 'http://localhost:8123',
  username: 'default',
  password: '',
  database: 'eco_analytics',
});

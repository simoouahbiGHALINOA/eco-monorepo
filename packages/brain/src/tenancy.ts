import { TenantContext } from './types.js';

export class TenantManager {
  /**
   * Resolves tenant context from a request or identifier.
   * In a production system, this would involve a database lookup and caching.
   */
  async resolveTenant(tenantId: string): Promise<TenantContext> {
    // Mocking tenant resolution
    const tenants: Record<string, TenantContext> = {
      'tenant-1': {
        tenantId: 'tenant-1',
        plan: 'enterprise',
        region: 'us-east-1',
        config: { dbSchema: 'tenant_1_schema', storageBucket: 'eco-t1-assets' }
      },
      'tenant-2': {
        tenantId: 'tenant-2',
        plan: 'free',
        region: 'eu-west-1',
        config: { dbSchema: 'shared_schema', storageBucket: 'eco-shared-assets' }
      }
    };

    const tenant = tenants[tenantId];
    if (!tenant) throw new Error(`Tenant ${tenantId} not found`);
    return tenant;
  }

  /**
   * Provides a strategy for database isolation.
   */
  getDatabaseStrategy(tenant: TenantContext): 'schema' | 'database' | 'shared' {
    if (tenant.plan === 'enterprise') return 'database';
    if (tenant.plan === 'pro') return 'schema';
    return 'shared';
  }
}

export const tenantManager = new TenantManager();

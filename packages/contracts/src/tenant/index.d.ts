export interface TenantContext {
    tenantId: string;
    plan: 'free' | 'pro' | 'enterprise';
    region: string;
    config: Record<string, any>;
}
export type TenantDTO = {
    id: string;
    name: string;
    plan: 'free' | 'pro' | 'enterprise';
};
export type TenancyContext = {
    tenantId: string;
    userId: string;
};
export * from './org-rbac.js';

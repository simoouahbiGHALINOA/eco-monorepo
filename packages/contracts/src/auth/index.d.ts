export type Permission = {
    action: string;
    resource: string;
    effect: 'allow' | 'deny';
    conditions?: Record<string, any>;
};
export interface UserIdentity {
    id: string;
    roles: string[];
    attributes: Record<string, any>;
    tenantId: string;
}
export type UserDTO = {
    id: string;
    email: string;
    role: 'admin' | 'user' | 'agent';
};
export type SessionDTO = {
    sessionId: string;
    userId: string;
    expiresAt: Date;
};

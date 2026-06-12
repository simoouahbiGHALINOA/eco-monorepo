import { OrgRole, Permission } from '@eco/contracts';

export class RBACEngine {
  private static readonly ROLE_PERMISSIONS: Record<OrgRole, string[]> = {
    Owner: ['*'], // Full access
    Admin: [
      'organization:manage',
      'member:manage',
      'billing:manage',
      'memory:read',
      'memory:write',
      'memory:delete',
      'agent:read',
      'agent:write',
      'agent:execute',
    ],
    Editor: [
      'organization:read',
      'memory:read',
      'memory:write',
      'agent:read',
      'agent:execute',
    ],
    Viewer: [
      'organization:read',
      'memory:read',
      'agent:read',
    ],
  };

  /**
   * Checks if a role has a specific permission
   * @param role The role to check
   * @param permission The permission string (e.g., 'memory:write')
   */
  static hasPermission(role: OrgRole, permission: string): boolean {
    const permissions = this.ROLE_PERMISSIONS[role];
    if (permissions.includes('*')) return true;
    return permissions.includes(permission);
  }

  /**
   * Validates if a user has the required permission within a tenant context
   * @param userRole The user's role in the organization
   * @param requiredPermission The permission required for the operation
   * @throws Error if permission is denied
   */
  static async guard(userRole: OrgRole, requiredPermission: string): Promise<void> {
    if (!this.hasPermission(userRole, requiredPermission)) {
      throw new Error(`Forbidden: Required permission ${requiredPermission} not granted for role ${userRole}`);
    }
  }
}

export interface PermissionGuardContext {
  userId: string;
  tenantId: string;
  role: OrgRole;
}

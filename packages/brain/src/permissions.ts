import { UserIdentity, Permission } from './types.js';

export class PermissionEngine {
  /**
   * Evaluates if a user has permission to perform an action on a resource.
   * Supports both RBAC (via roles) and ABAC (via attributes/conditions).
   */
  public async authorize(
    user: UserIdentity, 
    action: string, 
    resource: string, 
    context: Record<string, any> = {}
  ): Promise<boolean> {
    // 1. Fetch permissions for user's roles (RBAC)
    const permissions = await this.getPermissionsForUser(user);

    for (const perm of permissions) {
      if (perm.action === action && perm.resource === resource) {
        if (perm.effect === 'deny') return false;
        
        // 2. Evaluate ABAC conditions
        if (perm.conditions) {
          if (this.evaluateConditions(perm.conditions, user, context)) {
            return true;
          }
        } else {
          // No conditions, simple RBAC match
          return true;
        }
      }
    }

    return false;
  }

  private async getPermissionsForUser(user: UserIdentity): Promise<Permission[]> {
    // In a real implementation, this would query a DB or Cache
    // Mocking a few permissions for the prototype
    const mockPermissions: Record<string, Permission[]> = {
      'admin': [
        { action: '*', resource: '*', effect: 'allow' }
      ],
      'editor': [
        { action: 'write', resource: 'document', effect: 'allow', conditions: { 'owner': true } },
        { action: 'read', resource: 'document', effect: 'allow' }
      ],
      'viewer': [
        { action: 'read', resource: 'document', effect: 'allow' }
      ]
    };

    let userPerms: Permission[] = [];
    for (const role of user.roles) {
      userPerms = [...userPerms, ...(mockPermissions[role] || [])];
    }
    return userPerms;
  }

  private evaluateConditions(conditions: Record<string, any>, user: UserIdentity, context: Record<string, any>): boolean {
    for (const [key, value] of Object.entries(conditions)) {
      // Check if the condition matches user attributes or request context
      const actualValue = user.attributes[key] ?? context[key];
      if (actualValue !== value) return false;
    }
    return true;
  }
}

export const permissionEngine = new PermissionEngine();

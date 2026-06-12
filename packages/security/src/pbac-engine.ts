import { prisma } from '@eco/database';

export interface PolicyEvaluationContext {
  userId: string;
  resource: string;
  action: string;
  attributes?: Record<string, any>;
}

export interface EvaluationResult {
  allowed: boolean;
  reason: string;
  policyId?: string;
}

export interface ConditionComparator {
  eq: (val: any, compare: any) => boolean;
  ne: (val: any, compare: any) => boolean;
  gt: (val: any, compare: any) => boolean;
  gte: (val: any, compare: any) => boolean;
  lt: (val: any, compare: any) => boolean;
  lte: (val: any, compare: any) => boolean;
  in: (val: any, compare: any) => boolean;
  contains: (val: any, compare: any) => boolean;
  startsWith: (val: any, compare: any) => boolean;
  endsWith: (val: any, compare: any) => boolean;
}

export class PBACEngine {
  private static comparators: ConditionComparator = {
    eq: (val, compare) => val === compare,
    ne: (val, compare) => val !== compare,
    gt: (val, compare) => val > compare,
    gte: (val, compare) => val >= compare,
    lt: (val, compare) => val < compare,
    lte: (val, compare) => val <= compare,
    in: (val, compare) => Array.isArray(compare) && compare.includes(val),
    contains: (val, compare) => String(val).includes(String(compare)),
    startsWith: (val, compare) => String(val).startsWith(String(compare)),
    endsWith: (val, compare) => String(val).endsWith(String(compare)),
  };

  static async evaluate(
    context: PolicyEvaluationContext
  ): Promise<EvaluationResult> {
    try {
      const user = await prisma.user.findUnique({
        where: { id: context.userId },
      });

      if (!user) {
        return {
          allowed: false,
          reason: 'User not found',
        };
      }

      const userPolicy = await prisma.userPolicy?.findFirst?.({
        where: { userId: context.userId },
      });

      const userAttributes = userPolicy
        ? typeof userPolicy.attributes === 'string'
          ? JSON.parse(userPolicy.attributes)
          : userPolicy.attributes
        : {};

      const evaluationAttributes = {
        ...userAttributes,
        role: user.role,
        userId: user.id,
        isAdmin: user.role === 'ADMIN',
        isModerator: user.role === 'MODERATOR',
        ...context.attributes,
      };

      const result = await this.evaluatePolicies(
        context.resource,
        context.action,
        evaluationAttributes
      );

      return result;
    } catch (error) {
      console.error('PBAC Evaluation Error:', error);
      return {
        allowed: false,
        reason: 'Evaluation error',
      };
    }
  }

  private static async evaluatePolicies(
    resource: string,
    action: string,
    attributes: Record<string, any>
  ): Promise<EvaluationResult> {
    const defaultPolicies = this.getDefaultPolicies(attributes.role);

    for (const policy of defaultPolicies) {
      if (this.matchesResource(resource, policy.resources)) {
        if (this.matchesAction(action, policy.actions)) {
          if (policy.conditions && policy.conditions.length > 0) {
            const conditionsMet = this.evaluateConditions(
              policy.conditions,
              attributes
            );
            if (conditionsMet) {
              return {
                allowed: policy.effect === 'Allow',
                reason: `${policy.effect}ed by policy: ${policy.name}`,
              };
            }
          } else {
            return {
              allowed: policy.effect === 'Allow',
              reason: `${policy.effect}ed by policy: ${policy.name}`,
            };
          }
        }
      }
    }

    return {
      allowed: false,
      reason: 'No matching policy found',
    };
  }

  private static getDefaultPolicies(
    role: string
  ): Array<{
    name: string;
    resources: string[];
    actions: string[];
    conditions?: any[];
    effect: string;
  }> {
    const policies: Record<string, any> = {
      ADMIN: [
        {
          name: 'Admin Full Access',
          resources: ['*'],
          actions: ['*'],
          effect: 'Allow',
        },
      ],
      MODERATOR: [
        {
          name: 'Moderator Content Management',
          resources: ['post:*', 'comment:*', 'user:moderate'],
          actions: ['read', 'write', 'delete', 'moderate'],
          effect: 'Allow',
        },
        {
          name: 'Moderator Cannot Delete Users',
          resources: ['user:*'],
          actions: ['delete'],
          effect: 'Deny',
        },
      ],
      USER: [
        {
          name: 'User Own Content Read',
          resources: ['post:own', 'comment:own'],
          actions: ['read'],
          effect: 'Allow',
        },
        {
          name: 'User Own Content Write',
          resources: ['post:own', 'comment:own'],
          actions: ['write'],
          effect: 'Allow',
          conditions: [
            {
              attribute: 'isOwner',
              operator: 'eq',
              value: true,
            },
          ],
        },
        {
          name: 'User Profile Read',
          resources: ['user:profile'],
          actions: ['read'],
          effect: 'Allow',
        },
        {
          name: 'User Cannot Admin',
          resources: ['system:*', 'admin:*'],
          actions: ['*'],
          effect: 'Deny',
        },
      ],
    };

    return policies[role] || policies.USER;
  }

  private static matchesResource(
    resource: string,
    policyResources: string[]
  ): boolean {
    return policyResources.some((pattern) => {
      if (pattern === '*') return true;
      if (pattern.endsWith(':*')) {
        const prefix = pattern.slice(0, -2);
        return resource.startsWith(prefix);
      }
      return resource === pattern;
    });
  }

  private static matchesAction(
    action: string,
    policyActions: string[]
  ): boolean {
    return policyActions.some((pattern) => {
      if (pattern === '*') return true;
      return action === pattern;
    });
  }

  private static evaluateConditions(
    conditions: any[],
    attributes: Record<string, any>
  ): boolean {
    return conditions.every((condition) => {
      const value = attributes[condition.attribute];
      const compareFn =
        this.comparators[condition.operator as keyof ConditionComparator];

      if (!compareFn) {
        console.warn(`Unknown operator: ${condition.operator}`);
        return false;
      }

      return compareFn(value, condition.value);
    });
  }

  static async guard(
    context: PolicyEvaluationContext
  ): Promise<void> {
    const result = await this.evaluate(context);

    if (!result.allowed) {
      throw new Error(`Access Denied: ${result.reason}`);
    }
  }

  static async setUserAttributes(
    userId: string,
    attributes: Record<string, any>
  ): Promise<void> {
    try {
      const existing = await prisma.userPolicy?.findFirst?.({
        where: { userId },
      });

      if (existing) {
        await prisma.userPolicy?.update?.({
          where: { id: existing.id },
          data: {
            attributes,
            updatedAt: new Date(),
          },
        });
      } else {
        await prisma.userPolicy?.create?.({
          data: {
            userId,
            attributes,
          },
        });
      }
    } catch (error) {
      console.error('Failed to set user attributes:', error);
    }
  }

  static async getUserAttributes(
    userId: string
  ): Promise<Record<string, any>> {
    try {
      const userPolicy = await prisma.userPolicy?.findFirst?.({
        where: { userId },
      });

      if (!userPolicy?.attributes) return {};
      const raw = userPolicy.attributes;
      if (typeof raw === 'string') {
        return JSON.parse(raw);
      }
      return typeof raw === 'object' && raw !== null ? raw : {};
    } catch (error) {
      console.error('Failed to get user attributes:', error);
      return {};
    }
  }
}

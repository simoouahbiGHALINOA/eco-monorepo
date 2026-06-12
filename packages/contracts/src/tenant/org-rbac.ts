export type OrgRole = 'Owner' | 'Admin' | 'Editor' | 'Viewer';

export interface Organization {
  id: string;
  name: string;
  slug: string;
  createdAt: Date;
  updatedAt: Date;
  ownerId: string;
  plan: 'free' | 'pro' | 'enterprise';
  settings: Record<string, any>;
}

export interface OrganizationMember {
  organizationId: string;
  userId: string;
  role: OrgRole;
  joinedAt: Date;
}

export interface OrgPermission {
  id: string;
  name: string;
  action: string; // 'read', 'write', 'delete', 'manage', 'execute'
  resource: string; // 'memory', 'agent', 'billing', 'member', 'organization'
}

export interface RolePermission {
  role: OrgRole;
  permissionId: string;
}

export type OrgMemberDTO = {
  userId: string;
  email: string;
  role: OrgRole;
};

export type OrganizationDTO = {
  id: string;
  name: string;
  slug: string;
  plan: 'free' | 'pro' | 'enterprise';
};

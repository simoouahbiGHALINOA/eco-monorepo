import { NextRequest, NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';
import { prisma } from '@eco/database';

/**
 * Admin API Route for User Role Update
 * 
 * Usage:
 * - PATCH /api/admin/users/[userId]
 * 
 * Requires: ADMIN role
 */

async function verifyAdmin(session: any) {
  if (!session || !session.user) return false;
  
  const user = await prisma.user.findUnique({
    where: { id: session.user.id as string },
    select: { role: true }
  });
  
  return user?.role === 'ADMIN';
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: { userId: string } }
) {
  try {
    const session = await getSession();
    if (!(await verifyAdmin(session))) {
      return NextResponse.json({ error: 'Forbidden: Admin access required' }, { status: 403 });
    }

    const { userId } = params;
    const body = await request.json();

    if (!body.role) {
      return NextResponse.json({ error: 'Role is required' }, { status: 400 });
    }

    const validRoles = ['USER', 'ADMIN', 'MODERATOR'];
    if (!validRoles.includes(body.role)) {
      return NextResponse.json({ error: 'Invalid role provided' }, { status: 400 });
    }

    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: { role: body.role },
      select: {
        id: true,
        email: true,
        username: true,
        role: true,
      },
    });

    return NextResponse.json({ message: 'User role updated successfully', user: updatedUser });
  } catch (error) {
    console.error('Admin user update error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

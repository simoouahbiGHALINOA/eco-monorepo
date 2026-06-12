import { NextRequest, NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';
import { prisma } from '@eco/database';

/**
 * Admin API Route for User Management
 * 
 * Usage:
 * - GET /api/admin/users?search=...
 * - PATCH /api/admin/users/[id]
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

export async function GET(request: NextRequest) {
  try {
    const session = await getSession();
    if (!(await verifyAdmin(session))) {
      return NextResponse.json({ error: 'Forbidden: Admin access required' }, { status: 403 });
    }

    const { searchParams } = new URL(request.url);
    const search = searchParams.get('search');

    const users = await prisma.user.findMany({
      where: search ? {
        OR: [
          { username: { contains: search, mode: 'insensitive' } },
          { email: { contains: search, mode: 'insensitive' } },
        ],
      } : {},
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        email: true,
        username: true,
        fullName: true,
        role: true,
        isVerified: true,
        createdAt: true,
      },
    });

    return NextResponse.json(users);
  } catch (error) {
    console.error('Admin users fetch error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

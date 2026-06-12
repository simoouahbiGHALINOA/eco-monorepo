import { NextRequest, NextResponse } from 'next/server';
export const dynamic = 'force-dynamic';
import { getSession } from '@/lib/auth';
import { prisma } from '@eco/database';

/**
 * Protected API Route for User Profile
 * 
 * Usage:
 * - GET /api/protected/user/profile
 * - PUT /api/protected/user/profile
 * - Requires authentication
 * - Note: PBAC temporarily disabled (UserPolicy table not yet created)
 */

export async function GET(request: NextRequest) {
  try {
    // Get session
    const session = await getSession();

    if (!session || !session.user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    // Load full user from database
    const user = await prisma.user.findUnique({
      where: { id: session.user.id as string },
      select: {
        id: true,
        email: true,
        username: true,
        fullName: true,
        avatarUrl: true,
      },
    });

    if (!user) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({ message: 'Access granted', user });
  } catch (error) {
    console.error('Protected route error:', error);
    return NextResponse.json(
      { error: 'Internal Server Error' },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest) {
  try {
    const session = await getSession();

    if (!session || !session.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();

    const allowedKeys: Array<keyof typeof body> = ['fullName', 'username', 'avatarUrl'] as any;
    const updateData: any = {};

    for (const key of allowedKeys) {
      if (body[key] !== undefined && body[key] !== null) {
        updateData[key] = body[key];
      }
    }

    // Validate username uniqueness if it's being changed
    if (updateData.username) {
      const existingUser = await prisma.user.findFirst({
        where: {
          username: {
            equals: updateData.username,
            mode: 'insensitive',
          },
          NOT: {
            id: session.user.id as string,
          },
        },
      });

      if (existingUser) {
        return NextResponse.json({ error: 'Username already taken' }, { status: 409 });
      }
    }


    const updated = await prisma.user.update({
      where: { id: session.user.id as string },
      data: updateData,
      select: { id: true, email: true, username: true, fullName: true, avatarUrl: true },
    });

    return NextResponse.json({ message: 'Profile updated', user: updated });
  } catch (error) {
    console.error('Profile update error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

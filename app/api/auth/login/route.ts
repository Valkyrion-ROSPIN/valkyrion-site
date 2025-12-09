import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import * as bcrypt from 'bcryptjs';
import { auditLog } from '@/lib/audit';

export async function POST(request: NextRequest) {
  try {
    const { email, password } = await request.json();

    if (!email || !password) {
      return NextResponse.json(
        { error: 'Email and password are required' },
        { status: 400 }
      );
    }

    const user = await prisma.user.findUnique({
      where: { email },
      include: { division: true },
    });

    if (!user || user.status !== 'ACTIVE') {
      await auditLog({
        actorUserId: null,
        action: 'LOGIN_FAILED',
        entityType: 'User',
        metadata: { email, reason: 'Invalid credentials or inactive account' },
      });
      return NextResponse.json(
        { error: 'Invalid credentials' },
        { status: 401 }
      );
    }

    const isValid = await bcrypt.compare(password, user.passwordHash);
    if (!isValid) {
      await auditLog({
        actorUserId: null,
        action: 'LOGIN_FAILED',
        entityType: 'User',
        metadata: { email, reason: 'Invalid password' },
      });
      return NextResponse.json(
        { error: 'Invalid credentials' },
        { status: 401 }
      );
    }

    await auditLog({
      actorUserId: user.id,
      action: 'LOGIN_SUCCESS',
      entityType: 'User',
      entityId: user.id,
      metadata: { email },
    });

    // Return user data (session will be handled by NextAuth)
    return NextResponse.json({
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        divisionId: user.divisionId,
        division: user.division ? {
          id: user.division.id,
          name: user.division.name,
          code: user.division.code,
        } : null,
      },
    });
  } catch (error) {
    console.error('Login error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}



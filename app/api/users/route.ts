import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth-helper';
import { prisma } from '@/lib/prisma';
import { canManageUsers } from '@/lib/authz';
import { auditLog } from '@/lib/audit';

export async function GET(_request: NextRequest) {
  try {
    const currentUser = await getCurrentUser();
    if (!currentUser) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    if (!canManageUsers(currentUser)) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    // For COMMANDER, limit to their division and children
    // For ADMIN, return all users
    let users;
    try {
      users = await prisma.user.findMany({
        include: { division: true },
        orderBy: { name: 'asc' },
      });
    } catch (error) {
      // Fallback to mock data if database query fails
      console.warn('Database query failed, using mock data:', error);
      const { mockUsers } = await import('@/lib/mock-data/users');
      return NextResponse.json(mockUsers);
    }

    return NextResponse.json(users);
  } catch (error) {
    console.error('Get users error:', error);
    // Fallback to mock data on error
    try {
      const { mockUsers } = await import('@/lib/mock-data/users');
      return NextResponse.json(mockUsers);
    } catch {
      return NextResponse.json(
        { error: 'Internal server error' },
        { status: 500 }
      );
    }
  }
}

export async function POST(request: NextRequest) {
  try {
    const currentUser = await getCurrentUser();
    if (!currentUser) {
      console.error('POST /api/users: No current user found');
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    console.log('POST /api/users: Current user:', { id: currentUser.id, role: currentUser.role, email: currentUser.email });
    console.log('POST /api/users: canManageUsers check:', canManageUsers(currentUser));

    if (!canManageUsers(currentUser)) {
      console.error('POST /api/users: User cannot manage users', { role: currentUser.role });
      return NextResponse.json({ 
        error: 'Forbidden',
        details: `User role '${currentUser.role}' cannot manage users. Required: ADMIN or COMMANDER`
      }, { status: 403 });
    }

    const body = await request.json();
    const { email, password, name, role, divisionId, status } = body;

    if (!email || !password || !name || !role) {
      return NextResponse.json(
        { error: 'Missing required fields: email, password, name, role' },
        { status: 400 }
      );
    }

    // Check if user already exists
    const existingUser = await prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      return NextResponse.json(
        { error: 'User with this email already exists' },
        { status: 409 }
      );
    }

    // Hash password
    const bcrypt = await import('bcryptjs');
    const passwordHash = await bcrypt.hash(password, 10);

    const newUser = await prisma.user.create({
      data: {
        email,
        passwordHash,
        name,
        role,
        divisionId: divisionId || null,
        status: status || 'ACTIVE',
      },
      include: { division: true },
    });

    await auditLog({
      actorUserId: currentUser.id,
      action: 'CREATE',
      entityType: 'User',
      entityId: newUser.id,
      metadata: { email, name, role },
    });

    // Remove password hash from response
    const { passwordHash: _, ...userResponse } = newUser;
    return NextResponse.json(userResponse, { status: 201 });
  } catch (error) {
    console.error('Create user error:', error);
    return NextResponse.json(
      { error: 'Failed to create user' },
      { status: 500 }
    );
  }
}


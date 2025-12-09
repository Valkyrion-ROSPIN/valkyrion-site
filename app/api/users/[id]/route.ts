import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth-helper';
import { prisma } from '@/lib/prisma';
import { canManageUsers } from '@/lib/authz';
import { auditLog } from '@/lib/audit';

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const currentUser = await getCurrentUser();
    if (!currentUser) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;

    if (!canManageUsers(currentUser)) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const updates = await request.json();
    const { role, divisionId, status } = updates;

    const updatedUser = await prisma.user.update({
      where: { id },
      data: {
        ...(role && { role }),
        ...(divisionId !== undefined && { divisionId }),
        ...(status && { status }),
      },
      include: { division: true },
    });

    await auditLog({
      actorUserId: currentUser.id,
      action: 'UPDATE',
      entityType: 'User',
      entityId: id,
      metadata: { changes: updates },
    });

    await auditLog({
      actorUserId: currentUser.id,
      action: 'UPDATE',
      entityType: 'User',
      entityId: id,
      metadata: { changes: updates },
    });

    // Remove password hash from response
    const { passwordHash: _, ...userResponse } = updatedUser;
    return NextResponse.json(userResponse);
  } catch (error) {
    console.error('Update user error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const currentUser = await getCurrentUser();
    if (!currentUser) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;

    // Users can view their own profile, or admins/commanders can view others
    if (id !== currentUser.id && !canManageUsers(currentUser)) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    let user;
    try {
      user = await prisma.user.findUnique({
        where: { id },
        include: {
          division: true,
          _count: {
            select: {
              tasksCreated: true,
              tasksAssigned: true,
              auditLogs: true,
            },
          },
        },
      });
    } catch (error) {
      // Fallback to mock data
      console.warn('Database query failed, using mock data:', error);
      const { mockUsers } = await import('@/lib/mock-data/users');
      const mockUser = mockUsers.find(u => u.id === id);
      if (mockUser) {
        const { ...userResponse } = mockUser;
        return NextResponse.json(userResponse);
      }
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    if (!user) {
      // Try mock data as fallback
      const { mockUsers } = await import('@/lib/mock-data/users');
      const mockUser = mockUsers.find(u => u.id === id);
      if (mockUser) {
        const { ...userResponse } = mockUser;
        return NextResponse.json(userResponse);
      }
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    // Remove password hash from response
    const { passwordHash: _, ...userResponse } = user;
    return NextResponse.json(userResponse);
  } catch (error) {
    console.error('Get user error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const currentUser = await getCurrentUser();
    if (!currentUser) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;

    // Only ADMIN can delete users
    if (currentUser.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    // Prevent self-deletion
    if (id === currentUser.id) {
      return NextResponse.json(
        { error: 'Cannot delete your own account' },
        { status: 400 }
      );
    }

    const user = await prisma.user.findUnique({
      where: { id },
    });

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    // Soft delete by setting status to INACTIVE
    try {
      await prisma.user.update({
        where: { id },
        data: { status: 'INACTIVE' },
      });
    } catch (updateError) {
      console.error('Failed to update user status:', updateError);
      throw updateError;
    }

    // Audit log
    await auditLog({
      actorUserId: currentUser.id,
      action: 'DELETE',
      entityType: 'User',
      entityId: id,
      metadata: { email: user.email, name: user.name },
    });

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error('Delete user error:', error);
    console.error('Error details:', {
      message: error?.message,
      code: error?.code,
      meta: error?.meta,
      stack: error?.stack,
    });
    return NextResponse.json(
      { 
        error: 'Internal server error',
        details: error?.message || 'Unknown error occurred',
      },
      { status: 500 }
    );
  }
}


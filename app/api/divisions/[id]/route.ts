import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth-helper';
import { prisma } from '@/lib/prisma';
import { auditLog } from '@/lib/audit';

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

    let division;
    try {
      division = await prisma.division.findUnique({
        where: { id },
        include: {
          parent: true,
          children: true,
          users: {
            include: { division: true },
          },
          missions: {
            include: {
              division: true,
              _count: {
                select: { alerts: true, tasks: true, aois: true },
              },
            },
          },
          _count: {
            select: { users: true, missions: true },
          },
        },
      });
    } catch (error) {
      // Fallback to mock data
      console.warn('Database query failed, using mock data:', error);
      const { mockDivisions } = await import('@/lib/mock-data/divisions');
      const { mockUsers } = await import('@/lib/mock-data/users');
      const mockDivision = mockDivisions.find(d => d.id === id);
      if (mockDivision) {
        return NextResponse.json({
          ...mockDivision,
          users: mockUsers.filter(u => u.divisionId === id),
          missions: [],
        });
      }
      return NextResponse.json({ error: 'Division not found' }, { status: 404 });
    }

    if (!division) {
      // Try mock data as fallback
      const { mockDivisions } = await import('@/lib/mock-data/divisions');
      const { mockUsers } = await import('@/lib/mock-data/users');
      const mockDivision = mockDivisions.find(d => d.id === id);
      if (mockDivision) {
        return NextResponse.json({
          ...mockDivision,
          users: mockUsers.filter(u => u.divisionId === id),
          missions: [],
        });
      }
      return NextResponse.json({ error: 'Division not found' }, { status: 404 });
    }

    // RBAC check - ADMIN can see all divisions
    if (currentUser.role !== 'ADMIN') {
      if (currentUser.role === 'COMMANDER' && currentUser.divisionId) {
        // Check if this division is accessible
        const accessibleDivisions = await prisma.division.findMany({
          where: {
            OR: [
              { id: currentUser.divisionId },
              { parentId: currentUser.divisionId },
            ],
          },
          select: { id: true },
        });
        if (!accessibleDivisions.find((d: any) => d.id === id)) {
          return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
        }
      } else if (currentUser.divisionId !== id) {
        return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
      }
    }

    return NextResponse.json(division);
  } catch (error) {
    console.error('Get division error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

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

    // Only ADMIN can update divisions
    if (currentUser.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const body = await request.json();
    const { name, code, parentId } = body;

    const existingDivision = await prisma.division.findUnique({
      where: { id },
    });

    if (!existingDivision) {
      return NextResponse.json({ error: 'Division not found' }, { status: 404 });
    }

    // Check code uniqueness if changed
    if (code && code !== existingDivision.code) {
      const codeExists = await prisma.division.findUnique({
        where: { code },
      });
      if (codeExists) {
        return NextResponse.json(
          { error: 'Division code already exists' },
          { status: 409 }
        );
      }
    }

    // Prevent circular hierarchy
    if (parentId === id) {
      return NextResponse.json(
        { error: 'Division cannot be its own parent' },
        { status: 400 }
      );
    }

    const updatedDivision = await prisma.division.update({
      where: { id },
      data: {
        ...(name && { name }),
        ...(code && { code }),
        ...(parentId !== undefined && { parentId: parentId || null }),
      },
      include: {
        parent: true,
        children: true,
        _count: {
          select: { users: true, missions: true },
        },
      },
    });

    await auditLog({
      actorUserId: currentUser.id,
      action: 'UPDATE',
      entityType: 'Division',
      entityId: id,
      metadata: { changes: body },
    });

    return NextResponse.json(updatedDivision);
  } catch (error) {
    console.error('Update division error:', error);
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

    // Only ADMIN can delete divisions
    if (currentUser.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const division = await prisma.division.findUnique({
      where: { id },
      include: {
        _count: {
          select: { users: true, missions: true, children: true },
        },
      },
    });

    if (!division) {
      return NextResponse.json({ error: 'Division not found' }, { status: 404 });
    }

    // Prevent deletion if division has users, missions, or children
    if (division._count.users > 0 || division._count.missions > 0 || division._count.children > 0) {
      return NextResponse.json(
        { error: 'Cannot delete division with users, missions, or child divisions' },
        { status: 400 }
      );
    }

    await prisma.division.delete({
      where: { id },
    });

    await auditLog({
      actorUserId: currentUser.id,
      action: 'DELETE',
      entityType: 'Division',
      entityId: id,
      metadata: { name: division.name, code: division.code },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Delete division error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}


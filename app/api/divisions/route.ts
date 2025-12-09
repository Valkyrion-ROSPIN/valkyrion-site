import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth-helper';
import { prisma } from '@/lib/prisma';

export async function GET(_request: NextRequest) {
  try {
    const currentUser = await getCurrentUser();
    if (!currentUser) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // ADMIN can see all divisions
    if (currentUser.role === 'ADMIN') {
      const divisions = await prisma.division.findMany({
        include: {
          parent: true,
          children: true,
          _count: {
            select: { users: true, missions: true },
          },
        },
        orderBy: { name: 'asc' },
      });
      return NextResponse.json(divisions);
    }

    // COMMANDER can see their division and children
    if (currentUser.role === 'COMMANDER' && currentUser.divisionId) {
      const divisions = await prisma.division.findMany({
        where: {
          OR: [
            { id: currentUser.divisionId },
            { parentId: currentUser.divisionId },
          ],
        },
        include: {
          parent: true,
          children: true,
          _count: {
            select: { users: true, missions: true },
          },
        },
        orderBy: { name: 'asc' },
      });
      return NextResponse.json(divisions);
    }

    // ANALYST/VIEWER can only see their own division
    if (currentUser.divisionId) {
      const division = await prisma.division.findUnique({
        where: { id: currentUser.divisionId },
        include: {
          parent: true,
          children: true,
          _count: {
            select: { users: true, missions: true },
          },
        },
      });
      return NextResponse.json(division ? [division] : []);
    }

    return NextResponse.json([]);
  } catch (error) {
    console.error('Get divisions error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const currentUser = await getCurrentUser();
    if (!currentUser) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Only ADMIN can create divisions
    if (currentUser.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const body = await request.json();
    const { name, code, parentId } = body;

    if (!name || !code) {
      return NextResponse.json(
        { error: 'Missing required fields: name, code' },
        { status: 400 }
      );
    }

    // Check if code already exists
    const existingDivision = await prisma.division.findUnique({
      where: { code },
    });

    if (existingDivision) {
      return NextResponse.json(
        { error: 'Division with this code already exists' },
        { status: 409 }
      );
    }

    const newDivision = await prisma.division.create({
      data: {
        name,
        code,
        parentId: parentId || null,
      },
      include: {
        parent: true,
        children: true,
        _count: {
          select: { users: true, missions: true },
        },
      },
    });

    const { auditLog } = await import('@/lib/audit');
    await auditLog({
      actorUserId: currentUser.id,
      action: 'CREATE',
      entityType: 'Division',
      entityId: newDivision.id,
      metadata: { name, code },
    });

    return NextResponse.json(newDivision, { status: 201 });
  } catch (error) {
    console.error('Create division error:', error);
    return NextResponse.json(
      { error: 'Failed to create division' },
      { status: 500 }
    );
  }
}


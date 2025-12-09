import { NextRequest, NextResponse } from 'next/server';
import { getAuthSession } from '@/lib/auth-helper';
import { prisma } from '@/lib/prisma';

export async function GET(_request: NextRequest) {
  try {
    const session = await getAuthSession();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const currentUser = await prisma.user.findUnique({
      where: { id: session.user.id },
      include: { division: true },
    });

    if (!currentUser) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    // Build where clause based on user role
    let where: any = {};

    if (currentUser.role === 'ADMIN') {
      // ADMIN can see all missions
      where = {};
    } else if (currentUser.role === 'COMMANDER' && currentUser.divisionId) {
      // COMMANDER can see missions for their division and child divisions
      const childDivisionIds = await prisma.division.findMany({
        where: { parentId: currentUser.divisionId },
        select: { id: true },
      });
      where = {
        divisionId: {
          in: [currentUser.divisionId, ...childDivisionIds.map((d: { id: string }) => d.id)],
        },
      };
    } else if (currentUser.divisionId) {
      // ANALYST/VIEWER can only see missions for their division
      where = { divisionId: currentUser.divisionId };
    } else {
      return NextResponse.json([]);
    }

    const missions = await prisma.mission.findMany({
      where,
      include: {
        division: true,
        _count: {
          select: { aois: true, alerts: true, tasks: true },
        },
      },
      orderBy: { startTime: 'desc' },
    });

    return NextResponse.json(missions);
  } catch (error) {
    console.error('Get missions error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}


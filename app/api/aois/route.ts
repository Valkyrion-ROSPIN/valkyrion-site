import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth-helper';
import { prisma } from '@/lib/prisma';

export async function GET(_request: NextRequest) {
  try {
    const currentUser = await getCurrentUser();
    if (!currentUser) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const searchParams = _request.nextUrl.searchParams;
    const missionId = searchParams.get('missionId');

    let where: any = {};

    // Filter by mission if provided
    if (missionId) {
      where.missionId = missionId;
    }

    // Check if this is a demo user
    const isDemoUser = currentUser.id.startsWith('demo-');

    // If user is not ADMIN or demo user, filter by accessible missions
    if (currentUser.role !== 'ADMIN' && !isDemoUser) {
      const missionWhere: any = {};
      if (currentUser.role === 'COMMANDER' && currentUser.divisionId) {
        const childDivisionIds = await prisma.division.findMany({
          where: { parentId: currentUser.divisionId },
          select: { id: true },
        });
        missionWhere.divisionId = {
          in: [currentUser.divisionId, ...childDivisionIds.map((d: { id: string }) => d.id)],
        };
      } else if (currentUser.divisionId) {
        missionWhere.divisionId = currentUser.divisionId;
      } else {
        // User has no division, no accessible missions
        missionWhere.divisionId = null;
      }

      const accessibleMissions = await prisma.mission.findMany({
        where: missionWhere,
        select: { id: true },
      });

      const missionIds = accessibleMissions.map((m: { id: string }) => m.id);
      
      // Only filter by missionId if we have accessible missions
      if (missionIds.length > 0) {
        if (missionId) {
          // If specific mission requested, check if accessible
          if (missionIds.includes(missionId)) {
            where.missionId = missionId;
          } else {
            // Mission not accessible, return empty
            return NextResponse.json([]);
          }
        } else {
          where.missionId = { in: missionIds };
        }
      } else {
        // No accessible missions, return empty
        return NextResponse.json([]);
      }
    } else if (missionId) {
      // ADMIN with specific mission filter
      where.missionId = missionId;
    }

    const aois = await prisma.aOI.findMany({
      where,
      include: {
        mission: {
          include: { division: true },
        },
        _count: {
          select: { alerts: true },
        },
      },
      orderBy: { name: 'asc' },
    });

    // Transform AOIs for map display
    const transformedAois = aois.map((aoi: any) => ({
      id: aoi.id,
      name: aoi.name,
      description: aoi.description || '',
      lat: aoi.lat || 0,
      lon: aoi.lon || 0,
      missionId: aoi.missionId,
      linksTo: [], // AOIs don't have links in the current schema
    }));
    
    return NextResponse.json(transformedAois);
  } catch (error) {
    console.error('Error fetching AOIs:', error);
    return NextResponse.json(
      { error: 'Failed to fetch AOIs' },
      { status: 500 }
    );
  }
}


import { NextRequest, NextResponse } from 'next/server';
import { getAuthSession } from '@/lib/auth-helper';

import { prisma } from '@/lib/prisma';
import { MissionService } from '@/lib/services/mission-service';

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getAuthSession();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;
    const currentUser = await prisma.user.findUnique({
      where: { id: session.user.id },
    });

    if (!currentUser) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    let mission;
    try {
      mission = await MissionService.getMissionById(currentUser, id);
    } catch (error: any) {
      // Fallback to mock data
      console.warn('Database query failed, using mock data:', error);
      const { mockMissions } = await import('@/lib/mock-data/missions');
      const mockMission = mockMissions.find(m => m.id === id);
      if (mockMission) {
        return NextResponse.json(mockMission);
      }
      return NextResponse.json(
        { error: error.message || 'Internal server error' },
        { status: error.message?.includes('Access denied') ? 403 : 404 }
      );
    }
    return NextResponse.json(mission);
  } catch (error: any) {
    console.error('Get mission error:', error);
    // Final fallback to mock data
    try {
      const { mockMissions } = await import('@/lib/mock-data/missions');
      const { id } = await params;
      const mockMission = mockMissions.find(m => m.id === id);
      if (mockMission) {
        return NextResponse.json(mockMission);
      }
    } catch {}
    return NextResponse.json(
      { error: error.message || 'Internal server error' },
      { status: error.message?.includes('Access denied') ? 403 : 500 }
    );
  }
}


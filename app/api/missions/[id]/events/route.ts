import { NextRequest, NextResponse } from 'next/server';
import { getAuthSession } from '@/lib/auth-helper';

import { MissionService } from '@/lib/services/mission-service';
import { MissionEventService } from '@/lib/services/mission-event-service';
import { prisma } from '@/lib/prisma';

export async function GET(
  request: NextRequest,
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

    // Check access
    const canSee = await MissionService.canSeeMission(currentUser, id);
    if (!canSee) {
      return NextResponse.json({ error: 'Access denied' }, { status: 403 });
    }

    const searchParams = request.nextUrl.searchParams;
    const fromTime = searchParams.get('fromTime');
    const toTime = searchParams.get('toTime');
    const eventTypes = searchParams.get('eventTypes')?.split(',').filter(Boolean);

    const events = await MissionEventService.getMissionEvents(id, {
      fromTime: fromTime ? new Date(fromTime) : undefined,
      toTime: toTime ? new Date(toTime) : undefined,
      eventTypes,
    });

    return NextResponse.json(events);
  } catch (error) {
    console.error('Get mission events error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}


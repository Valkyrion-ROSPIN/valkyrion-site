import { NextRequest, NextResponse } from 'next/server';
import { getAuthSession } from '@/lib/auth-helper';

import { prisma } from '@/lib/prisma';
import { TaskService } from '@/lib/services/task-service';

export async function GET(_request: NextRequest) {
  try {
    const session = await getAuthSession();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const currentUser = await prisma.user.findUnique({
      where: { id: session.user.id },
    });

    if (!currentUser) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    const searchParams = _request.nextUrl.searchParams;
    const assignedToUserId = searchParams.get('assignedToUserId');
    const assignedToDivisionId = searchParams.get('assignedToDivisionId');
    const missionId = searchParams.get('missionId');
    const satelliteId = searchParams.get('satelliteId');
    const status = searchParams.get('status');

    let where: any = {};

    if (assignedToUserId) where.assignedToUserId = assignedToUserId;
    if (assignedToDivisionId) where.assignedToDivisionId = assignedToDivisionId;
    if (missionId) where.missionId = missionId;
    if (satelliteId) where.satelliteId = satelliteId;
    if (status) where.status = status;

    // RBAC: ANALYST can only see tasks assigned to them
    if (currentUser.role === 'ANALYST') {
      where.assignedToUserId = currentUser.id;
    } else if (currentUser.role === 'COMMANDER' && currentUser.divisionId) {
      // COMMANDER can see tasks for their division
      where.assignedToDivisionId = currentUser.divisionId;
    }
    // ADMIN can see all tasks (no additional filter)

    const tasks = await prisma.task.findMany({
      where,
      include: {
        createdBy: {
          select: { id: true, name: true, email: true },
        },
        assignedToUser: {
          select: { id: true, name: true, email: true },
        },
        assignedToDivision: {
          select: { id: true, name: true, code: true },
        },
        mission: {
          include: { division: true },
        },
        alert: {
          include: { aoi: true },
        },
        satellite: {
          select: { id: true, name: true, type: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json(tasks);
  } catch (error) {
    console.error('Get tasks error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getAuthSession();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const {
      title,
      description,
      priority,
      dueAt,
      assignedToUserId,
      assignedToDivisionId,
      missionId,
      alertId,
      satelliteId,
    } = body;

    const task = await TaskService.createTask({
      title,
      description,
      priority,
      dueAt: dueAt ? new Date(dueAt) : undefined,
      assignedToUserId,
      assignedToDivisionId,
      missionId,
      alertId,
      satelliteId,
    }, session.user.id);

    return NextResponse.json(task, { status: 201 });
  } catch (error: any) {
    console.error('Create task error:', error);
    return NextResponse.json(
      { error: error.message || 'Internal server error' },
      { status: error.message?.includes('permission') ? 403 : 500 }
    );
  }
}


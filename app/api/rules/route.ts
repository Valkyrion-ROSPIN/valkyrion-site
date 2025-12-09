import { NextRequest, NextResponse } from 'next/server';
import { getAuthSession } from '@/lib/auth-helper';

import { prisma } from '@/lib/prisma';
import { canManageMissions } from '@/lib/authz';
import { auditLog } from '@/lib/audit';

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

    // Only ADMIN and COMMANDER can view rules
    if (!canManageMissions(currentUser)) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const searchParams = _request.nextUrl.searchParams;
    const missionId = searchParams.get('missionId');

    const rules = await prisma.alertRule.findMany({
      where: {
        ...(missionId && { missionId }),
      },
      include: {
        mission: true,
        assignToDivision: true,
        createdBy: {
          select: { id: true, name: true, email: true },
        },
      },
      orderBy: [{ priority: 'desc' }, { createdAt: 'desc' }],
    });

    return NextResponse.json(rules);
  } catch (error) {
    console.error('Get rules error:', error);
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

    const currentUser = await prisma.user.findUnique({
      where: { id: session.user.id },
    });

    if (!currentUser || !canManageMissions(currentUser)) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const body = await request.json();
    const {
      name,
      description,
      enabled,
      priority,
      severity,
      category,
      missionId,
      aoiId,
      autoCreateTask,
      taskTitleTemplate,
      taskDescriptionTemplate,
      taskPriority,
      assignToDivisionId,
      assignToRole,
    } = body;

    const rule = await prisma.alertRule.create({
      data: {
        name,
        description,
        enabled: enabled !== false,
        priority: priority || 0,
        severity,
        category,
        missionId: missionId || null,
        aoiId: aoiId || null,
        autoCreateTask: autoCreateTask || false,
        taskTitleTemplate,
        taskDescriptionTemplate,
        taskPriority,
        assignToDivisionId: assignToDivisionId || null,
        assignToRole,
        createdById: currentUser.id,
      },
      include: {
        mission: true,
        assignToDivision: true,
        createdBy: {
          select: { id: true, name: true, email: true },
        },
      },
    });

    await auditLog({
      actorUserId: currentUser.id,
      action: 'CREATE',
      entityType: 'AlertRule',
      entityId: rule.id,
      metadata: { name: rule.name },
    });

    return NextResponse.json(rule, { status: 201 });
  } catch (error) {
    console.error('Create rule error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}


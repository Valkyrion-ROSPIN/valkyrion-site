import { NextRequest, NextResponse } from 'next/server';
import { getAuthSession } from '@/lib/auth-helper';
import { prisma } from '@/lib/prisma';
import { canUpdateTaskStatus, canAssignTasks } from '@/lib/authz';
import { auditLog } from '@/lib/audit';

export async function PATCH(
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

    const task = await prisma.task.findUnique({
      where: { id },
    });

    if (!task) {
      return NextResponse.json({ error: 'Task not found' }, { status: 404 });
    }

    const body = await request.json();
    const { status, priority, assignedToUserId, assignedToDivisionId, dueAt, description } = body;

    // RBAC checks
    if (status && !canUpdateTaskStatus(currentUser, task.assignedToUserId, task.assignedToDivisionId)) {
      return NextResponse.json(
        { error: 'You do not have permission to update this task status' },
        { status: 403 }
      );
    }

    if ((assignedToUserId || assignedToDivisionId) && !canAssignTasks(currentUser)) {
      return NextResponse.json(
        { error: 'You do not have permission to reassign tasks' },
        { status: 403 }
      );
    }

    const updates: any = {};
    if (status) updates.status = status;
    if (priority) updates.priority = priority;
    if (assignedToUserId !== undefined) updates.assignedToUserId = assignedToUserId;
    if (assignedToDivisionId !== undefined) updates.assignedToDivisionId = assignedToDivisionId;
    if (dueAt) updates.dueAt = new Date(dueAt);
    if (description !== undefined) updates.description = description;

    const updatedTask = await prisma.task.update({
      where: { id },
      data: updates,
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
      },
    });

    await auditLog({
      actorUserId: currentUser.id,
      action: 'UPDATE',
      entityType: 'Task',
      entityId: id,
      metadata: { changes: updates },
    });

    return NextResponse.json(updatedTask);
  } catch (error) {
    console.error('Update task error:', error);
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
    const session = await getAuthSession();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;
    const { prisma } = await import('@/lib/prisma');
    const { canManageMissions } = await import('@/lib/authz');
    const { auditLog } = await import('@/lib/audit');

    const currentUser = await prisma.user.findUnique({
      where: { id: session.user.id },
    });

    if (!currentUser || !canManageMissions(currentUser)) {
      return NextResponse.json(
        { error: 'You do not have permission to delete tasks' },
        { status: 403 }
      );
    }

    await prisma.task.delete({
      where: { id },
    });

    await auditLog({
      actorUserId: currentUser.id,
      action: 'DELETE',
      entityType: 'Task',
      entityId: id,
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Delete task error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}


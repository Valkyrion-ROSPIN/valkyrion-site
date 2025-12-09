import { NextRequest, NextResponse } from 'next/server';
import { getAuthSession } from '@/lib/auth-helper';

import { prisma } from '@/lib/prisma';
import { canManageMissions } from '@/lib/authz';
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

    if (!currentUser || !canManageMissions(currentUser)) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const updates = await request.json();
    const updatedRule = await prisma.alertRule.update({
      where: { id },
      data: updates,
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
      action: 'UPDATE',
      entityType: 'AlertRule',
      entityId: id,
      metadata: { changes: updates },
    });

    return NextResponse.json(updatedRule);
  } catch (error) {
    console.error('Update rule error:', error);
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
    const currentUser = await prisma.user.findUnique({
      where: { id: session.user.id },
    });

    if (!currentUser || !canManageMissions(currentUser)) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    await prisma.alertRule.delete({
      where: { id },
    });

    await auditLog({
      actorUserId: currentUser.id,
      action: 'DELETE',
      entityType: 'AlertRule',
      entityId: id,
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Delete rule error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}


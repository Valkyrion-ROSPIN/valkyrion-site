import { NextRequest, NextResponse } from 'next/server';
import { getAuthSession } from '@/lib/auth-helper';
import { prisma } from '@/lib/prisma';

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
    
    let alert;
    try {
      alert = await prisma.alert.findUnique({
        where: { id },
        include: {
          aoi: true,
          mission: {
            include: { division: true },
          },
          task: {
            include: {
              createdBy: true,
              assignedToUser: true,
              assignedToDivision: true,
            },
          },
        },
      });
    } catch (error) {
      // Fallback to mock data
      console.warn('Database query failed, using mock data:', error);
      const { mockAlerts } = await import('@/lib/mock-data/alerts');
      const mockAlert = mockAlerts.find(a => a.id === id);
      if (mockAlert) {
        return NextResponse.json({
          ...mockAlert,
          aoi: { name: mockAlert.aoiName, lat: mockAlert.lat, lon: mockAlert.lon },
          mission: null,
          task: null,
        });
      }
      return NextResponse.json(
        { error: 'Alert not found' },
        { status: 404 }
      );
    }

    if (!alert) {
      // Try mock data as fallback
      const { mockAlerts } = await import('@/lib/mock-data/alerts');
      const mockAlert = mockAlerts.find(a => a.id === id);
      if (mockAlert) {
        return NextResponse.json({
          ...mockAlert,
          aoi: { name: mockAlert.aoiName, lat: mockAlert.lat, lon: mockAlert.lon },
          mission: null,
          task: null,
        });
      }
      return NextResponse.json(
        { error: 'Alert not found' },
        { status: 404 }
      );
    }

    // Transform for frontend
    const transformedAlert = {
      id: alert.id,
      title: alert.title,
      description: alert.description || '',
      aoiName: alert.aoi?.name || 'Unknown AOI',
      lat: alert.aoi?.lat || 0,
      lon: alert.aoi?.lon || 0,
      time: alert.detectedAt?.toISOString() || new Date().toISOString(),
      severity: alert.severity.toLowerCase(),
      category: alert.category,
      status: alert.status,
      missionId: alert.missionId,
      aoiId: alert.aoiId,
      task: alert.task,
      mission: alert.mission,
      aoi: alert.aoi,
    };

    return NextResponse.json(transformedAlert);
  } catch (error) {
    console.error('Error fetching alert:', error);
    return NextResponse.json(
      { error: 'Failed to fetch alert' },
      { status: 500 }
    );
  }
}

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

    const body = await request.json();
    const { status, severity, description, taskId } = body;

    // Check if alert exists
    const existingAlert = await prisma.alert.findUnique({
      where: { id },
      include: { mission: true },
    });

    if (!existingAlert) {
      return NextResponse.json({ error: 'Alert not found' }, { status: 404 });
    }

    // Update alert
    const updatedAlert = await prisma.alert.update({
      where: { id },
      data: {
        ...(status && { status }),
        ...(severity && { severity }),
        ...(description !== undefined && { description }),
        ...(taskId !== undefined && { taskId }),
      },
      include: {
        aoi: true,
        mission: {
          include: { division: true },
        },
        task: true,
      },
    });

    // Log mission event if status changed
    if (status && status !== existingAlert.status && updatedAlert.missionId) {
      const { MissionEventService } = await import('@/lib/services/mission-event-service');
      await MissionEventService.logEvent({
        missionId: updatedAlert.missionId,
        eventType: 'ALERT_UPDATED',
        actorUserId: currentUser.id,
        entityType: 'Alert',
        entityId: id,
        metadata: { status, previousStatus: existingAlert.status },
      });
    }

    // Audit log
    const { auditLog } = await import('@/lib/audit');
    await auditLog({
      actorUserId: currentUser.id,
      action: 'UPDATE',
      entityType: 'Alert',
      entityId: id,
      metadata: { changes: body },
    });

    // Transform for frontend
    const transformedAlert = {
      id: updatedAlert.id,
      title: updatedAlert.title,
      description: updatedAlert.description || '',
      aoiName: updatedAlert.aoi?.name || 'Unknown AOI',
      lat: updatedAlert.aoi?.lat || 0,
      lon: updatedAlert.aoi?.lon || 0,
      time: updatedAlert.detectedAt?.toISOString() || new Date().toISOString(),
      severity: updatedAlert.severity.toLowerCase(),
      category: updatedAlert.category,
      status: updatedAlert.status,
      missionId: updatedAlert.missionId,
      aoiId: updatedAlert.aoiId,
      task: updatedAlert.task,
      mission: updatedAlert.mission,
      aoi: updatedAlert.aoi,
    };

    return NextResponse.json(transformedAlert);
  } catch (error) {
    console.error('Error updating alert:', error);
    return NextResponse.json(
      { error: 'Failed to update alert' },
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

    if (!currentUser || currentUser.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const alert = await prisma.alert.findUnique({
      where: { id },
    });

    if (!alert) {
      return NextResponse.json({ error: 'Alert not found' }, { status: 404 });
    }

    await prisma.alert.delete({
      where: { id },
    });

    // Audit log
    const { auditLog } = await import('@/lib/audit');
    await auditLog({
      actorUserId: currentUser.id,
      action: 'DELETE',
      entityType: 'Alert',
      entityId: id,
      metadata: { title: alert.title },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting alert:', error);
    return NextResponse.json(
      { error: 'Failed to delete alert' },
      { status: 500 }
    );
  }
}


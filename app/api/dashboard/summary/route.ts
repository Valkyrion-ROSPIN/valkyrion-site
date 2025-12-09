import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth-helper';
import { prisma } from '@/lib/prisma';

export async function GET(_request: NextRequest) {
  try {
    const currentUser = await getCurrentUser();
    if (!currentUser) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Check if this is a demo user
    const isDemoUser = currentUser.id.startsWith('demo-');

    // Build mission filter based on user role
    let missionWhere: any = {};

    if (currentUser.role === 'ADMIN' || isDemoUser) {
      // ADMIN or demo users can see all missions
      missionWhere = {};
    } else if (currentUser.role === 'COMMANDER' && currentUser.divisionId) {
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
      missionWhere.divisionId = null; // No accessible missions
    }

    const accessibleMissions = await prisma.mission.findMany({
      where: missionWhere,
      select: { id: true },
    });
    const missionIds = accessibleMissions.map((m: { id: string }) => m.id);

    // Alerts in last 24h and 7 days
    const now = new Date();
    const last24h = new Date(now.getTime() - 24 * 60 * 60 * 1000);
    const last7days = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

    // Build alert where clause - for ADMIN, no mission filter; for others, filter by accessible missions
    let alertWhere24h: any = { detectedAt: { gte: last24h } };
    let alertWhere7d: any = { detectedAt: { gte: last7days } };
    
    if (currentUser.role === 'ADMIN') {
      // ADMIN sees all alerts
    } else if (missionIds.length > 0) {
      alertWhere24h.missionId = { in: missionIds };
      alertWhere7d.missionId = { in: missionIds };
    } else {
      // No accessible missions, no alerts
      alertWhere24h.missionId = null;
      alertWhere7d.missionId = null;
    }

    const alerts24h = await prisma.alert.count({
      where: alertWhere24h,
    });

    const alerts7d = await prisma.alert.count({
      where: alertWhere7d,
    });

    const alertsBySeverity24h = await prisma.alert.groupBy({
      by: ['severity'],
      where: alertWhere24h,
      _count: true,
    });

    const alertsBySeverity7d = await prisma.alert.groupBy({
      by: ['severity'],
      where: alertWhere7d,
      _count: true,
    });

    // Tasks by status
    let taskWhere: any = {};
    if (currentUser.role === 'ANALYST') {
      taskWhere.assignedToUserId = currentUser.id;
    } else if (currentUser.role === 'COMMANDER' && currentUser.divisionId) {
      taskWhere.assignedToDivisionId = currentUser.divisionId;
    }

    const tasksByStatus = await prisma.task.groupBy({
      by: ['status'],
      where: taskWhere,
      _count: true,
    });

    // Active missions count
    const activeMissionsCount = await prisma.mission.count({
      where: {
        ...missionWhere,
        status: 'ACTIVE',
      },
    });

    return NextResponse.json({
      alerts: {
        last24h: alerts24h,
        last7days: alerts7d,
        bySeverity24h: alertsBySeverity24h.reduce((acc: Record<string, number>, item: { severity: string; _count: number }) => {
          acc[item.severity] = item._count;
          return acc;
        }, {} as Record<string, number>),
        bySeverity7d: alertsBySeverity7d.reduce((acc: Record<string, number>, item: { severity: string; _count: number }) => {
          acc[item.severity] = item._count;
          return acc;
        }, {} as Record<string, number>),
      },
      tasks: {
        byStatus: tasksByStatus.reduce((acc: Record<string, number>, item: { status: string; _count: number }) => {
          acc[item.status] = item._count;
          return acc;
        }, {} as Record<string, number>),
        total: tasksByStatus.reduce((sum: number, item: { _count: number }) => sum + item._count, 0),
      },
      missions: {
        active: activeMissionsCount,
        total: accessibleMissions.length,
      },
    });
  } catch (error) {
    console.error('Get dashboard summary error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}


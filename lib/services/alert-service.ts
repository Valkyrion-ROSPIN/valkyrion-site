import { prisma } from '@/lib/prisma';
import { User } from '@prisma/client';
import { MissionEventService } from './mission-event-service';
import { NotificationService } from './notification-service';
import { RuleEngine } from './rule-engine';
import { auditLog } from '@/lib/audit';

export class AlertService {
  /**
   * Create alert and trigger rule engine
   */
  static async createAlert(data: {
    title: string;
    description?: string;
    severity: string; // LOW, MEDIUM, HIGH, CRITICAL
    category: string;
    aoiId: string;
    missionId?: string;
    dataSourceId?: string;
    detectedAt?: Date;
  }, actorUserId: string) {
    const alert = await prisma.alert.create({
      data: {
        ...data,
        detectedAt: data.detectedAt || new Date(),
      },
      include: {
        aoi: true,
        mission: true,
      },
    });

    // Log mission event
    if (alert.missionId) {
      await MissionEventService.logEvent({
        missionId: alert.missionId,
        eventType: 'ALERT_CREATED',
        actorUserId,
        entityType: 'Alert',
        entityId: alert.id,
        metadata: {
          title: alert.title,
          severity: alert.severity,
          category: alert.category,
        },
      });
    }

    // Audit log
    await auditLog({
      actorUserId,
      action: 'CREATE',
      entityType: 'Alert',
      entityId: alert.id,
      metadata: { title: alert.title },
    });

    // Trigger rule engine
    await RuleEngine.processAlert(alert);

    // Send notifications for high/critical alerts
    if (alert.severity === 'HIGH' || alert.severity === 'CRITICAL') {
      await NotificationService.notifyAlertEscalated(alert);
    }

    return alert;
  }

  /**
   * Get alerts with RBAC filtering
   */
  static async getAlerts(user: User | { id: string; role: string; divisionId: string | null }, filters?: {
    aoiId?: string;
    missionId?: string;
    severity?: string; // LOW, MEDIUM, HIGH, CRITICAL
    status?: string;
    timeFrom?: Date;
    timeTo?: Date;
  }) {
    let where: any = {};

    // Check if this is a demo user (ID starts with 'demo-')
    const isDemoUser = user.id.startsWith('demo-');

    // For ADMIN or demo users, show all alerts (no mission filtering)
    if (user.role === 'ADMIN' || isDemoUser) {
      // No mission filter for ADMIN or demo users
    } else {
      // Build mission filter based on user role
      let missionWhere: any = {};

      if (user.role === 'COMMANDER' && user.divisionId) {
        const childDivisionIds = await prisma.division.findMany({
          where: { parentId: user.divisionId },
          select: { id: true },
        });
        missionWhere.divisionId = {
          in: [user.divisionId, ...childDivisionIds.map((d: { id: string }) => d.id)],
        };
      } else if (user.divisionId) {
        missionWhere.divisionId = user.divisionId;
      } else {
        // User has no division, can only see alerts without missions
        missionWhere.divisionId = null;
      }

      const accessibleMissions = await prisma.mission.findMany({
        where: missionWhere,
        select: { id: true },
      });
      const missionIds = accessibleMissions.map((m: any) => m.id);

      // Filter by accessible missions or null (alerts without missions)
      if (missionIds.length > 0) {
        where.missionId = { in: missionIds };
      } else {
        // No accessible missions, only show alerts without missions
        where.missionId = null;
      }
    }

    // Apply additional filters
    if (filters?.aoiId) where.aoiId = filters.aoiId;
    if (filters?.missionId) where.missionId = filters.missionId;
    if (filters?.severity) where.severity = filters.severity;
    if (filters?.status) where.status = filters.status;

    if (filters?.timeFrom || filters?.timeTo) {
      where.detectedAt = {};
      if (filters.timeFrom) where.detectedAt.gte = filters.timeFrom;
      if (filters.timeTo) where.detectedAt.lte = filters.timeTo;
    }

    return prisma.alert.findMany({
      where,
      include: {
        aoi: true,
        mission: {
          include: { division: true },
        },
        task: true,
        dataSource: true,
      },
      orderBy: { detectedAt: 'desc' },
    });
  }
}


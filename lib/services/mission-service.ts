import { prisma } from '@/lib/prisma';
import type { User } from '@prisma/client';
import { canViewDivisionData } from '@/lib/authz';

// Re-export MissionEventService for convenience
export { MissionEventService } from './mission-event-service';

export class MissionService {
  /**
   * Get missions accessible to user based on RBAC
   */
  static async getAccessibleMissions(user: User) {
    if (user.role === 'ADMIN') {
      return prisma.mission.findMany({
        include: {
          division: true,
          _count: {
            select: { aois: true, alerts: true, tasks: true },
          },
        },
        orderBy: { startTime: 'desc' },
      });
    }

    if (user.role === 'COMMANDER' && user.divisionId) {
      const childDivisionIds = await prisma.division.findMany({
        where: { parentId: user.divisionId },
        select: { id: true },
      });
      return prisma.mission.findMany({
        where: {
          divisionId: {
            in: [user.divisionId, ...childDivisionIds.map((d: any) => d.id)],
          },
        },
        include: {
          division: true,
          _count: {
            select: { aois: true, alerts: true, tasks: true },
          },
        },
        orderBy: { startTime: 'desc' },
      });
    }

    if (user.divisionId) {
      return prisma.mission.findMany({
        where: { divisionId: user.divisionId },
        include: {
          division: true,
          _count: {
            select: { aois: true, alerts: true, tasks: true },
          },
        },
        orderBy: { startTime: 'desc' },
      });
    }

    return [];
  }

  /**
   * Check if user can view a specific mission
   */
  static async canSeeMission(user: User, missionId: string): Promise<boolean> {
    if (user.role === 'ADMIN') return true;

    const mission = await prisma.mission.findUnique({
      where: { id: missionId },
      include: { division: true },
    });

    if (!mission) return false;

    return canViewDivisionData(user as any, mission.divisionId);
  }

  /**
   * Get mission by ID with RBAC check
   */
  static async getMissionById(user: User, missionId: string) {
    const canSee = await this.canSeeMission(user, missionId);
    if (!canSee) {
      throw new Error('Access denied');
    }

    return prisma.mission.findUnique({
      where: { id: missionId },
      include: {
        division: true,
        aois: true,
        alerts: {
          include: { aoi: true, task: true },
          orderBy: { detectedAt: 'desc' },
        },
        tasks: {
          include: {
            createdBy: { select: { id: true, name: true } },
            assignedToUser: { select: { id: true, name: true } },
            assignedToDivision: { select: { id: true, name: true } },
          },
          orderBy: { createdAt: 'desc' },
        },
        _count: {
          select: { aois: true, alerts: true, tasks: true, events: true },
        },
      },
    });
  }
}


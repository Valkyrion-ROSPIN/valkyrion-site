import { prisma } from '@/lib/prisma';

export interface MissionEventData {
  missionId: string;
  eventType: string;
  actorUserId?: string | null;
  entityType: string;
  entityId?: string | null;
  metadata?: any;
  timestamp?: Date;
}

export class MissionEventService {
  /**
   * Log a mission event
   */
  static async logEvent(data: MissionEventData) {
    return prisma.missionEvent.create({
      data: {
        missionId: data.missionId,
        eventType: data.eventType,
        actorUserId: data.actorUserId || null,
        entityType: data.entityType,
        entityId: data.entityId || null,
        metadata: data.metadata || {},
        timestamp: data.timestamp || new Date(),
      },
    });
  }

  /**
   * Get mission events for timeline/replay
   */
  static async getMissionEvents(missionId: string, options?: {
    fromTime?: Date;
    toTime?: Date;
    eventTypes?: string[];
  }) {
    let where: any = { missionId };

    if (options?.fromTime || options?.toTime) {
      where.timestamp = {};
      if (options.fromTime) where.timestamp.gte = options.fromTime;
      if (options.toTime) where.timestamp.lte = options.toTime;
    }

    if (options?.eventTypes && options.eventTypes.length > 0) {
      where.eventType = { in: options.eventTypes };
    }

    return prisma.missionEvent.findMany({
      where,
      include: {
        actor: {
          select: { id: true, name: true, email: true },
        },
      },
      orderBy: { timestamp: 'asc' },
    });
  }

  /**
   * Get mission timeline (events grouped by time)
   */
  static async getMissionTimeline(missionId: string) {
    const events = await this.getMissionEvents(missionId);
    
    // Group events by time windows (e.g., hourly)
    const timeline: Record<string, any[]> = {};
    
    events.forEach((event: any) => {
      const timeKey = new Date(event.timestamp).toISOString().slice(0, 13) + ':00:00Z';
      if (!timeline[timeKey]) {
        timeline[timeKey] = [];
      }
      timeline[timeKey].push(event);
    });

    return timeline;
  }
}


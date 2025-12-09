import { prisma } from '@/lib/prisma';
import { Task, Alert } from '@prisma/client';

export class NotificationService {
  /**
   * Notify user of task assignment
   */
  static async notifyTaskAssigned(task: Task & { assignedToUser?: { name: string } | null }) {
    if (!task.assignedToUserId) return;

    await prisma.notification.create({
      data: {
        userId: task.assignedToUserId,
        type: 'TASK_ASSIGNED',
        title: 'Task Assigned',
        message: `You have been assigned a task: ${task.title}`,
        metadata: {
          taskId: task.id,
          taskTitle: task.title,
          priority: task.priority,
        },
      },
    });
  }

  /**
   * Notify user of task status change
   */
  static async notifyTaskStatusChanged(task: Task & { assignedToUser?: { name: string } | null }) {
    if (!task.assignedToUserId) return;

    await prisma.notification.create({
      data: {
        userId: task.assignedToUserId,
        type: 'TASK_STATUS_CHANGED',
        title: 'Task Status Updated',
        message: `Task "${task.title}" status changed to ${task.status}`,
        metadata: {
          taskId: task.id,
          taskTitle: task.title,
          status: task.status,
        },
      },
    });
  }

  /**
   * Notify users of alert escalation
   */
  static async notifyAlertEscalated(alert: Alert & { mission?: { divisionId: string } | null }) {
    // Notify all users in the mission's division
    if (!alert.mission?.divisionId) return;

    const users = await prisma.user.findMany({
      where: {
        divisionId: alert.mission.divisionId,
        status: 'ACTIVE',
        role: { in: ['COMMANDER', 'ANALYST'] },
      },
    });

    await prisma.notification.createMany({
      data: users.map((user: any) => ({
        userId: user.id,
        type: 'ALERT_ESCALATED',
        title: 'High Priority Alert',
        message: `Alert escalated: ${alert.title}`,
        metadata: {
          alertId: alert.id,
          alertTitle: alert.title,
          severity: alert.severity,
        },
      })),
    });
  }

  /**
   * Get notifications for user
   */
  static async getNotifications(userId: string, options?: { unreadOnly?: boolean }) {
    return prisma.notification.findMany({
      where: {
        userId,
        ...(options?.unreadOnly && { read: false }),
      },
      orderBy: { createdAt: 'desc' },
      take: 50,
    });
  }

  /**
   * Mark notification as read
   */
  static async markAsRead(notificationId: string, userId: string) {
    return prisma.notification.updateMany({
      where: {
        id: notificationId,
        userId, // Ensure user can only mark their own notifications
      },
      data: { read: true },
    });
  }
}


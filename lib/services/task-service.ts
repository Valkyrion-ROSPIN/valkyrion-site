import { prisma } from '@/lib/prisma';
import type { User } from '@prisma/client';
import { canAssignTasks, canUpdateTaskStatus, canAssignTaskToUser } from '@/lib/authz';
import { MissionEventService } from './mission-event-service';
import { NotificationService } from './notification-service';
import { auditLog } from '@/lib/audit';

export class TaskService {
  /**
   * Create task with RBAC checks
   */
  static async createTask(data: {
    title: string;
    description?: string;
    priority?: string;
    dueAt?: Date;
    assignedToUserId?: string;
    assignedToDivisionId?: string;
    missionId?: string;
    alertId?: string;
    satelliteId?: string;
  }, actorUserId: string) {
    const actor = await prisma.user.findUnique({ where: { id: actorUserId } });
    if (!actor) throw new Error('User not found');

    // RBAC: Only ADMIN and COMMANDER can assign tasks to others
    if (data.assignedToUserId && data.assignedToUserId !== actor.id) {
      if (!canAssignTasks(actor)) {
        throw new Error('You do not have permission to assign tasks to others');
      }

      const targetUser = await prisma.user.findUnique({
        where: { id: data.assignedToUserId },
      });
      if (targetUser && !canAssignTaskToUser(actor, data.assignedToUserId, targetUser.divisionId)) {
        throw new Error('You do not have permission to assign tasks to this user');
      }
    }

    // ANALYST can create tasks for themselves
    if (actor.role === 'ANALYST' && !data.assignedToUserId) {
      data.assignedToUserId = actor.id;
    }

    const task = await prisma.task.create({
      data: {
        title: data.title,
        description: data.description,
        priority: data.priority || 'MEDIUM',
        status: 'OPEN',
        createdById: actor.id,
        assignedToUserId: data.assignedToUserId || null,
        assignedToDivisionId: data.assignedToDivisionId || null,
        missionId: data.missionId || null,
        alertId: data.alertId || null,
        satelliteId: data.satelliteId || null,
        dueAt: data.dueAt || null,
      },
      include: {
        createdBy: { select: { id: true, name: true, email: true } },
        assignedToUser: { select: { id: true, name: true, email: true } },
        assignedToDivision: { select: { id: true, name: true, code: true } },
        mission: { include: { division: true } },
        alert: { include: { aoi: true } },
        satellite: { select: { id: true, name: true, type: true } },
      },
    });

    // Log mission event
    if (task.missionId) {
      await MissionEventService.logEvent({
        missionId: task.missionId,
        eventType: 'TASK_CREATED',
        actorUserId: actor.id,
        entityType: 'Task',
        entityId: task.id,
        metadata: {
          title: task.title,
          priority: task.priority,
          assignedToUserId: task.assignedToUserId,
          assignedToDivisionId: task.assignedToDivisionId,
        },
      });
    }

    // Send notification if assigned to user
    if (task.assignedToUserId) {
      await NotificationService.notifyTaskAssigned(task);
    }

    // Audit log
    await auditLog({
      actorUserId: actor.id,
      action: 'CREATE',
      entityType: 'Task',
      entityId: task.id,
      metadata: { title: task.title },
    });

    return task;
  }

  /**
   * Update task with RBAC checks
   */
  static async updateTask(taskId: string, updates: {
    status?: string;
    priority?: string;
    assignedToUserId?: string;
    assignedToDivisionId?: string;
    dueAt?: Date;
    description?: string;
  }, actorUserId: string) {
    const actor = await prisma.user.findUnique({ where: { id: actorUserId } });
    if (!actor) throw new Error('User not found');

    const task = await prisma.task.findUnique({ where: { id: taskId } });
    if (!task) throw new Error('Task not found');

    // RBAC checks
    if (updates.status && !canUpdateTaskStatus(actor, task.assignedToUserId, task.assignedToDivisionId)) {
      throw new Error('You do not have permission to update this task status');
    }

    if ((updates.assignedToUserId || updates.assignedToDivisionId) && !canAssignTasks(actor)) {
      throw new Error('You do not have permission to reassign tasks');
    }

    const updatedTask = await prisma.task.update({
      where: { id: taskId },
      data: updates,
      include: {
        createdBy: { select: { id: true, name: true, email: true } },
        assignedToUser: { select: { id: true, name: true, email: true } },
        assignedToDivision: { select: { id: true, name: true, code: true } },
        mission: { include: { division: true } },
        alert: { include: { aoi: true } },
        satellite: { select: { id: true, name: true, type: true } },
      },
    });

    // Log mission event if status changed
    if (updates.status && task.status !== updates.status && updatedTask.missionId) {
      await MissionEventService.logEvent({
        missionId: updatedTask.missionId,
        eventType: 'TASK_STATUS_CHANGED',
        actorUserId: actor.id,
        entityType: 'Task',
        entityId: task.id,
        metadata: {
          oldStatus: task.status,
          newStatus: updates.status,
        },
      });

      // Notify assigned user
      if (updatedTask.assignedToUserId) {
        await NotificationService.notifyTaskStatusChanged(updatedTask);
      }
    }

    // Audit log
    await auditLog({
      actorUserId: actor.id,
      action: 'UPDATE',
      entityType: 'Task',
      entityId: task.id,
      metadata: { changes: updates },
    });

    return updatedTask;
  }

  /**
   * Get tasks with RBAC filtering
   */
  static async getTasks(user: User, filters?: {
    assignedToUserId?: string;
    assignedToDivisionId?: string;
    missionId?: string;
    status?: string;
  }) {
    let where: any = {};

    // RBAC: ANALYST can only see tasks assigned to them
    if (user.role === 'ANALYST') {
      where.assignedToUserId = user.id;
    } else if (user.role === 'COMMANDER' && user.divisionId) {
      // COMMANDER can see tasks for their division
      where.assignedToDivisionId = user.divisionId;
    }
    // ADMIN can see all tasks (no additional filter)

    if (filters?.assignedToUserId) where.assignedToUserId = filters.assignedToUserId;
    if (filters?.assignedToDivisionId) where.assignedToDivisionId = filters.assignedToDivisionId;
    if (filters?.missionId) where.missionId = filters.missionId;
    if (filters?.status) where.status = filters.status;

    return prisma.task.findMany({
      where,
      include: {
        createdBy: { select: { id: true, name: true, email: true } },
        assignedToUser: { select: { id: true, name: true, email: true } },
        assignedToDivision: { select: { id: true, name: true, code: true } },
        mission: { include: { division: true } },
        alert: { include: { aoi: true } },
        satellite: { select: { id: true, name: true, type: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }
}


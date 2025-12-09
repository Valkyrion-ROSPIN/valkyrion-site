import { prisma } from '@/lib/prisma';
import type { Alert } from '@prisma/client';
import { TaskService } from './task-service';
import { MissionEventService } from './mission-event-service';
import { auditLog } from '@/lib/audit';

export class RuleEngine {
  /**
   * Process alert through rule engine
   */
  static async processAlert(alert: Alert) {
    // Get all enabled rules, ordered by priority
    const rules = await prisma.alertRule.findMany({
      where: {
        enabled: true,
        OR: [
          { missionId: alert.missionId },
          { missionId: null },
        ],
      },
      include: {
        assignToDivision: true,
      },
      orderBy: { priority: 'desc' },
    });

    for (const rule of rules) {
      if (await this.matchesRule(alert, rule)) {
        await this.executeRule(alert, rule);
      }
    }
  }

  /**
   * Check if alert matches rule conditions
   */
  private static async matchesRule(alert: Alert, rule: any): Promise<boolean> {
    // Check severity
    if (rule.severity && alert.severity !== rule.severity) {
      return false;
    }

    // Check category
    if (rule.category && alert.category !== rule.category) {
      return false;
    }

    // Check mission
    if (rule.missionId && alert.missionId !== rule.missionId) {
      return false;
    }

    // Check AOI
    if (rule.aoiId && alert.aoiId !== rule.aoiId) {
      return false;
    }

    return true;
  }

  /**
   * Execute rule actions
   */
  private static async executeRule(alert: Alert, rule: any) {
    if (!rule.autoCreateTask) return;

    // Generate task title and description from templates
    const taskTitle = this.interpolateTemplate(rule.taskTitleTemplate || 'Alert: {alertTitle}', {
      alertTitle: alert.title,
      alertSeverity: alert.severity,
      alertCategory: alert.category,
    });

    const taskDescription = this.interpolateTemplate(
      rule.taskDescriptionTemplate || alert.description || '',
      {
        alertTitle: alert.title,
        alertDescription: alert.description || '',
        alertSeverity: alert.severity,
        alertCategory: alert.category,
      }
    );

    // Determine assignee
    let assignedToUserId: string | undefined;
    let assignedToDivisionId: string | undefined;

    if (rule.assignToDivisionId) {
      assignedToDivisionId = rule.assignToDivisionId;
    } else if (rule.assignToRole) {
      // Find first user with the role in the mission's division
      if (alert.missionId) {
        const mission = await prisma.mission.findUnique({
          where: { id: alert.missionId },
          include: { division: { include: { users: true } } },
        });
        if (mission?.division) {
          const user = mission.division.users.find((u: any) => u.role === rule.assignToRole);
          if (user) assignedToUserId = user.id;
        }
      }
    }

    // Create task
    const task = await TaskService.createTask({
      title: taskTitle,
      description: taskDescription,
      priority: rule.taskPriority || 'MEDIUM',
      missionId: alert.missionId || undefined,
      alertId: alert.id,
      assignedToUserId,
      assignedToDivisionId,
    }, 'system'); // System user for auto-created tasks

    // Log mission event
    if (alert.missionId) {
      await MissionEventService.logEvent({
        missionId: alert.missionId,
        eventType: 'RULE_TRIGGERED',
        actorUserId: null,
        entityType: 'AlertRule',
        entityId: rule.id,
        metadata: {
          ruleName: rule.name,
          alertId: alert.id,
          taskId: task.id,
        },
      });
    }

    // Audit log
    await auditLog({
      actorUserId: null,
      action: 'RULE_TRIGGERED',
      entityType: 'AlertRule',
      entityId: rule.id,
      metadata: {
        ruleName: rule.name,
        alertId: alert.id,
        taskId: task.id,
      },
    });
  }

  /**
   * Interpolate template string with variables
   */
  private static interpolateTemplate(template: string, vars: Record<string, any>): string {
    let result = template;
    for (const [key, value] of Object.entries(vars)) {
      result = result.replace(new RegExp(`{${key}}`, 'g'), String(value));
    }
    return result;
  }
}


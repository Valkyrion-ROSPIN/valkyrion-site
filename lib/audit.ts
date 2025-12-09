import { prisma } from './prisma';

export async function auditLog(opts: {
  actorUserId: string | null;
  action: string;
  entityType: string;
  entityId?: string;
  metadata?: any;
}) {
  try {
    // If actorUserId is a demo user (starts with 'demo-'), set to null
    // because demo users don't exist in the database and foreign key constraint will fail
    const actorUserId = opts.actorUserId?.startsWith('demo-') ? null : opts.actorUserId;
    
    await prisma.auditLog.create({
      data: {
        actorUserId,
        action: opts.action,
        entityType: opts.entityType,
        entityId: opts.entityId,
        // Metadata is stored as JSON string in the schema
        metadata: opts.metadata ? JSON.stringify(opts.metadata) : null,
      },
    });
  } catch (error) {
    // Don't fail the request if audit logging fails
    console.error('Failed to create audit log:', error);
  }
}



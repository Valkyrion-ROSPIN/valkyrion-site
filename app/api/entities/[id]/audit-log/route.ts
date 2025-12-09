import { NextRequest, NextResponse } from 'next/server';
import { getMockEntityById } from '@/lib/mock-data/entities';
import type { EntityActivity } from '@/lib/types/entities';

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const entity = getMockEntityById(id);

    if (!entity) {
      return NextResponse.json(
        { error: 'Entity not found' },
        { status: 404 }
      );
    }

    // Generate mock audit log
    const auditLog: EntityActivity[] = [
      {
        id: `audit-${id}-1`,
        entityId: id,
        activityType: 'viewed',
        userId: 'agent-003',
        timestamp: new Date().toISOString(),
        metadata: {
          action: 'view',
          ipAddress: '192.168.1.100',
        },
      },
      {
        id: `audit-${id}-2`,
        entityId: id,
        activityType: 'updated',
        userId: 'agent-001',
        timestamp: entity.updatedAt,
        changes: [
          { field: 'confidence', oldValue: 70, newValue: entity.confidence },
        ],
        metadata: {
          action: 'update',
          reason: 'New intelligence received',
        },
      },
      {
        id: `audit-${id}-3`,
        entityId: id,
        activityType: 'exported',
        userId: 'agent-002',
        timestamp: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
        metadata: {
          action: 'export',
          format: 'PDF',
          destination: 'report-2024-11-22.pdf',
        },
      },
      {
        id: `audit-${id}-4`,
        entityId: id,
        activityType: 'created',
        userId: entity.createdBy,
        timestamp: entity.createdAt,
        metadata: {
          action: 'create',
          source: 'manual_entry',
        },
      },
    ];

    return NextResponse.json(auditLog);
  } catch (error) {
    console.error('Error fetching entity audit log:', error);
    return NextResponse.json(
      { error: 'Failed to fetch entity audit log' },
      { status: 500 }
    );
  }
}


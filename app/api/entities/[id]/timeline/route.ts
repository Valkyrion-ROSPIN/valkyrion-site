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

    // Generate mock timeline based on entity
    const timeline: EntityActivity[] = [
      {
        id: `act-${id}-1`,
        entityId: id,
        activityType: 'updated',
        userId: 'agent-001',
        timestamp: entity.updatedAt,
        changes: [
          { field: 'status', oldValue: 'inactive', newValue: entity.status },
        ],
        metadata: {
          type: 'alert',
          severity: 'high',
          description: 'Entity status updated',
        },
      },
      {
        id: `act-${id}-2`,
        entityId: id,
        activityType: 'analyzed',
        userId: 'system',
        timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
        metadata: {
          type: 'analysis',
          severity: 'medium',
          description: 'Automated analysis completed',
        },
      },
      {
        id: `act-${id}-3`,
        entityId: id,
        activityType: 'linked',
        userId: 'agent-002',
        timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
        metadata: {
          type: 'relationship',
          severity: 'low',
          description: 'New relationship established',
        },
      },
      {
        id: `act-${id}-4`,
        entityId: id,
        activityType: 'created',
        userId: entity.createdBy,
        timestamp: entity.createdAt,
        metadata: {
          type: 'creation',
          severity: 'info',
          description: 'Entity created',
        },
      },
    ];

    return NextResponse.json(timeline);
  } catch (error) {
    console.error('Error fetching entity timeline:', error);
    return NextResponse.json(
      { error: 'Failed to fetch entity timeline' },
      { status: 500 }
    );
  }
}


import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth-helper';
import { prisma } from '@/lib/prisma';

export async function GET(request: NextRequest) {
  try {
    const currentUser = await getCurrentUser();
    if (!currentUser) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const limit = parseInt(request.nextUrl.searchParams.get('limit') || '10', 10);
    const limitClamped = Math.min(Math.max(limit, 1), 50); // Clamp between 1 and 50

    // Fetch recent audit logs
    const auditLogs = await prisma.auditLog.findMany({
      take: limitClamped,
      orderBy: {
        createdAt: 'desc',
      },
      include: {
        actor: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });

    // Transform to frontend format
    const activities = auditLogs.map((log) => {
      let entityName = 'Unknown';
      try {
        const metadata = log.metadata ? JSON.parse(log.metadata) : {};
        entityName = metadata.name || metadata.title || log.entityId || 'Unknown';
      } catch {
        entityName = log.entityId || 'Unknown';
      }

      return {
        id: log.id,
        type: log.action.toLowerCase(),
        entity: entityName,
        entityType: log.entityType,
        user: log.actor?.name || log.actor?.email || 'System',
        time: log.createdAt.toISOString(),
        status: log.action === 'CREATE' ? 'normal' : log.action === 'DELETE' ? 'critical' : 'warning',
      };
    });

    return NextResponse.json(activities);
  } catch (error) {
    console.error('Get recent audit logs error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}


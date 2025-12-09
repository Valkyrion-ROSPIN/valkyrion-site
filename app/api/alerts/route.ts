import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth-helper';
import { prisma } from '@/lib/prisma';
import { AlertService } from '@/lib/services/alert-service';
import { canAssignTasks } from '@/lib/authz';

export async function POST(request: NextRequest) {
  try {
    const currentUser = await getCurrentUser();
    if (!currentUser) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    if (!canAssignTasks(currentUser)) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const body = await request.json();
    const { title, description, severity, category, aoiId, missionId, dataSourceId, detectedAt } = body;

    if (!title || !severity || !category || !aoiId) {
      return NextResponse.json(
        { error: 'Missing required fields: title, severity, category, aoiId' },
        { status: 400 }
      );
    }

    const alert = await AlertService.createAlert({
      title,
      description,
      severity,
      category,
      aoiId,
      missionId,
      dataSourceId,
      detectedAt: detectedAt ? new Date(detectedAt) : undefined,
    }, currentUser.id);

    // Transform for frontend
    const transformedAlert = {
      id: alert.id,
      title: alert.title,
      description: alert.description || '',
      aoiName: alert.aoi?.name || 'Unknown AOI',
      lat: alert.aoi?.lat || 0,
      lon: alert.aoi?.lon || 0,
      time: alert.detectedAt?.toISOString() || new Date().toISOString(),
      severity: alert.severity.toLowerCase(),
      category: alert.category,
      status: alert.status,
      missionId: alert.missionId,
      aoiId: alert.aoiId,
    };

    return NextResponse.json(transformedAlert, { status: 201 });
  } catch (error) {
    console.error('Error creating alert:', error);
    return NextResponse.json(
      { error: 'Failed to create alert' },
      { status: 500 }
    );
  }
}

export async function GET(_request: NextRequest) {
  try {
    const currentUser = await getCurrentUser();
    if (!currentUser) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const searchParams = _request.nextUrl.searchParams;
    const severityParam = searchParams.get('severity');
    const statusParam = searchParams.get('status');
    const filters = {
      aoiId: searchParams.get('aoiId') || undefined,
      missionId: searchParams.get('missionId') || undefined,
      severity: severityParam && severityParam !== 'all' ? severityParam.toUpperCase() as any : undefined,
      status: statusParam && statusParam !== 'all' ? statusParam : undefined,
      timeFrom: searchParams.get('timeFrom') ? new Date(searchParams.get('timeFrom')!) : undefined,
      timeTo: searchParams.get('timeTo') ? new Date(searchParams.get('timeTo')!) : undefined,
    };

    // Get alerts using AlertService (handles RBAC)
    const alerts = await AlertService.getAlerts(currentUser, filters);
    
    // Transform alerts to include lat/lon from AOI for map display
    const transformedAlerts = alerts.map((alert: any) => ({
      id: alert.id,
      title: alert.title,
      description: alert.description || '',
      aoiName: alert.aoi?.name || 'Unknown AOI',
      lat: alert.aoi?.lat || 0,
      lon: alert.aoi?.lon || 0,
      time: alert.detectedAt?.toISOString() || new Date().toISOString(),
      severity: alert.severity.toLowerCase(),
      category: alert.category,
      status: alert.status,
      missionId: alert.missionId,
      aoiId: alert.aoiId,
    }));
    
    return NextResponse.json(transformedAlerts);
  } catch (error) {
    console.error('Error fetching alerts:', error);
    return NextResponse.json(
      { error: 'Failed to fetch alerts' },
      { status: 500 }
    );
  }
}


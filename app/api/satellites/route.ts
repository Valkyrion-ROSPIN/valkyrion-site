import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth-helper';
import { prisma } from '@/lib/prisma';

export async function GET(_request: NextRequest) {
  try {
    const currentUser = await getCurrentUser();
    if (!currentUser) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const satellites = await prisma.satellite.findMany({
      orderBy: {
        name: 'asc',
      },
    });

    console.log('Satellites API: Returning', satellites.length, 'satellites');
    return NextResponse.json(satellites);
  } catch (error: any) {
    console.error('Get satellites error:', error);
    console.error('Error stack:', error?.stack);
    return NextResponse.json(
      { error: 'Internal server error', details: error?.message || String(error) },
      { status: 500 }
    );
  }
}


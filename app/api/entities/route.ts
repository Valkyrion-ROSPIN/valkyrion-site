import { NextRequest, NextResponse } from 'next/server';
import { mockEntities } from '@/lib/mock-data/entities';
import type { Entity, EntityListResponse } from '@/lib/types/entities';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const query = searchParams.get('query');
    const types = searchParams.get('types')?.split(',').filter(Boolean);
    const classification = searchParams.get('classification')?.split(',').filter(Boolean);
    const status = searchParams.get('status')?.split(',').filter(Boolean);
    const tags = searchParams.get('tags')?.split(',').filter(Boolean);
    const limit = parseInt(searchParams.get('limit') || '50', 10);
    const offset = parseInt(searchParams.get('offset') || '0', 10);

    let filteredEntities: Entity[] = [...mockEntities];

    // Filter by query (search in name, aliases, description)
    if (query) {
      const queryLower = query.toLowerCase();
      filteredEntities = filteredEntities.filter((entity) => {
        const nameMatch = entity.name.toLowerCase().includes(queryLower);
        const aliasMatch = 'aliases' in entity && 
          entity.aliases.some((alias) => alias.toLowerCase().includes(queryLower));
        const descMatch = entity.metadata?.description?.toLowerCase().includes(queryLower);
        return nameMatch || aliasMatch || descMatch;
      });
    }

    // Filter by types
    if (types && types.length > 0) {
      filteredEntities = filteredEntities.filter((entity) => types.includes(entity.type));
    }

    // Filter by classification
    if (classification && classification.length > 0) {
      filteredEntities = filteredEntities.filter((entity) => 
        classification.includes(entity.classification)
      );
    }

    // Filter by status
    if (status && status.length > 0) {
      filteredEntities = filteredEntities.filter((entity) => status.includes(entity.status));
    }

    // Filter by tags
    if (tags && tags.length > 0) {
      filteredEntities = filteredEntities.filter((entity) =>
        tags.some((tag) => entity.tags.includes(tag))
      );
    }

    const total = filteredEntities.length;
    const paginatedEntities = filteredEntities.slice(offset, offset + limit);

    const response: EntityListResponse = {
      entities: paginatedEntities,
      total,
      page: Math.floor(offset / limit) + 1,
      pageSize: limit,
      hasMore: offset + limit < total,
    };

    return NextResponse.json(response);
  } catch (error) {
    console.error('Error fetching entities:', error);
    return NextResponse.json(
      { error: 'Failed to fetch entities' },
      { status: 500 }
    );
  }
}



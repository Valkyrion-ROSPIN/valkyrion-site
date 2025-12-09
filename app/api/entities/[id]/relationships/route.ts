import { NextRequest, NextResponse } from 'next/server';
import { getMockEntityById } from '@/lib/mock-data/entities';
import type { EntityRelationship } from '@/lib/types/entities';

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

    // Generate mock relationships based on entity data
    const relationships: EntityRelationship[] = [];

    // Person entity relationships
    if (entity.type === 'person') {
      if ('knownAssociates' in entity) {
        entity.knownAssociates.forEach((associateId, index) => {
          relationships.push({
            id: `rel-${id}-${associateId}`,
            sourceId: id,
            targetId: associateId,
            relationshipType: 'associate',
            confidence: 75 + index * 5,
            classification: entity.classification,
            properties: {},
          });
        });
      }
      if ('affiliations' in entity) {
        entity.affiliations.forEach((orgId) => {
          relationships.push({
            id: `rel-${id}-${orgId}`,
            sourceId: id,
            targetId: orgId,
            relationshipType: 'affiliated_with',
            confidence: 85,
            classification: entity.classification,
            properties: {},
          });
        });
      }
    }

    // Organization entity relationships
    if (entity.type === 'organization') {
      if ('leadership' in entity) {
        entity.leadership.forEach((personId) => {
          relationships.push({
            id: `rel-${id}-${personId}`,
            sourceId: id,
            targetId: personId,
            relationshipType: 'led_by',
            confidence: 90,
            classification: entity.classification,
            properties: {},
          });
        });
      }
      if ('subsidiaries' in entity) {
        entity.subsidiaries.forEach((subId) => {
          relationships.push({
            id: `rel-${id}-${subId}`,
            sourceId: id,
            targetId: subId,
            relationshipType: 'parent_of',
            confidence: 95,
            classification: entity.classification,
            properties: {},
          });
        });
      }
    }

    // Event entity relationships
    if (entity.type === 'event') {
      if ('participants' in entity) {
        entity.participants.forEach((participantId) => {
          relationships.push({
            id: `rel-${id}-${participantId}`,
            sourceId: id,
            targetId: participantId,
            relationshipType: 'involved',
            confidence: 88,
            classification: entity.classification,
            properties: {},
          });
        });
      }
      if ('location' in entity && entity.location) {
        relationships.push({
          id: `rel-${id}-${entity.location}`,
          sourceId: id,
          targetId: entity.location,
          relationshipType: 'occurred_at',
          confidence: 92,
          classification: entity.classification,
          properties: {},
        });
      }
    }

    // Asset entity relationships
    if (entity.type === 'asset') {
      if ('owner' in entity && entity.owner) {
        relationships.push({
          id: `rel-${id}-${entity.owner}`,
          sourceId: id,
          targetId: entity.owner,
          relationshipType: 'owned_by',
          confidence: 80,
          classification: entity.classification,
          properties: {},
        });
      }
      if ('currentLocation' in entity && entity.currentLocation) {
        relationships.push({
          id: `rel-${id}-${entity.currentLocation}`,
          sourceId: id,
          targetId: entity.currentLocation,
          relationshipType: 'located_at',
          confidence: 75,
          classification: entity.classification,
          properties: {},
        });
      }
    }

    return NextResponse.json(relationships);
  } catch (error) {
    console.error('Error fetching entity relationships:', error);
    return NextResponse.json(
      { error: 'Failed to fetch entity relationships' },
      { status: 500 }
    );
  }
}


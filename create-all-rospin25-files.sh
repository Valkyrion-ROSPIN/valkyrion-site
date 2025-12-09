#!/bin/bash

echo "🚀 Creating ALL ROSPIN25 files with complete code..."

# ============================================================================
# CREATE DIRECTORY STRUCTURE
# ============================================================================

mkdir -p app/\(platform\)/{dashboard,objects,search,ontology,maps,graphs,missions,reports,admin}
mkdir -p app/entities/\[entityId\]
mkdir -p components/{layout,entity,providers}
mkdir -p hooks
mkdir -p lib/{types,mock-data}
mkdir -p store

echo "✅ Directory structure created"

# ============================================================================
# TYPES
# ============================================================================

cat > lib/types/entities.ts << 'TYPES_EOF'
export type EntityType = "person" | "organization" | "location" | "event" | "asset";
export type ClassificationLevel = "U" | "C" | "S" | "TS";
export type EntityStatus = "active" | "inactive" | "archived" | "verified" | "unverified";

export interface BaseEntity {
  id: string;
  type: EntityType;
  name: string;
  classification: ClassificationLevel;
  status: EntityStatus;
  createdAt: string;
  updatedAt: string;
  createdBy: string;
  tags: string[];
  confidence: number;
  metadata: Record<string, any>;
}

export interface PersonEntity extends BaseEntity {
  type: "person";
  aliases: string[];
  dateOfBirth?: string;
  placeOfBirth?: string;
  nationality: string[];
  occupation?: string;
  affiliations: string[];
  knownAssociates: string[];
  biometrics?: {
    photos: string[];
    fingerprints?: string[];
    dna?: string;
  };
  contactInfo?: {
    phones: string[];
    emails: string[];
    addresses: string[];
  };
}

export interface OrganizationEntity extends BaseEntity {
  type: "organization";
  aliases: string[];
  orgType: "government" | "military" | "corporate" | "ngo" | "criminal" | "terrorist" | "other";
  founded?: string;
  headquarters?: string;
  leadership: string[];
  subsidiaries: string[];
  parentOrg?: string;
  industry?: string;
  employees?: number;
}

export interface LocationEntity extends BaseEntity {
  type: "location";
  aliases: string[];
  locationType: "building" | "city" | "region" | "country" | "poi" | "safehouse" | "facility";
  coordinates?: {
    latitude: number;
    longitude: number;
    altitude?: number;
  };
  address?: {
    street?: string;
    city?: string;
    state?: string;
    country: string;
    postalCode?: string;
  };
  parentLocation?: string;
  strategic: boolean;
  controlled_by?: string;
}

export interface EventEntity extends BaseEntity {
  type: "event";
  eventType: "meeting" | "operation" | "incident" | "transaction" | "communication" | "movement";
  startDate: string;
  endDate?: string;
  location?: string;
  participants: string[];
  description: string;
  significance: "low" | "medium" | "high" | "critical";
  relatedEvents: string[];
}

export interface AssetEntity extends BaseEntity {
  type: "asset";
  assetType: "vehicle" | "weapon" | "technology" | "financial" | "document" | "digital";
  serialNumber?: string;
  owner?: string;
  currentLocation?: string;
  value?: {
    amount: number;
    currency: string;
  };
  specifications?: Record<string, any>;
  lastSeen?: string;
}

export type Entity = PersonEntity | OrganizationEntity | LocationEntity | EventEntity | AssetEntity;

export interface EntityRelationship {
  id: string;
  sourceId: string;
  targetId: string;
  relationshipType: string;
  confidence: number;
  validFrom?: string;
  validTo?: string;
  properties: Record<string, any>;
  classification: ClassificationLevel;
}

export interface EntityActivity {
  id: string;
  entityId: string;
  activityType: "created" | "updated" | "viewed" | "linked" | "analyzed" | "exported";
  userId: string;
  timestamp: string;
  changes?: {
    field: string;
    oldValue: any;
    newValue: any;
  }[];
  metadata: Record<string, any>;
}
TYPES_EOF

echo "✅ Types created"

# ============================================================================
# READY MESSAGE
# ============================================================================

echo ""
echo "📁 File structure created successfully!"
echo ""
echo "⚠️  IMPORTANT: This script created the structure."
echo "You still need to copy the component code from Claude's artifacts."
echo ""
echo "Would you like me to continue and create a file with instructions? (y/n)"


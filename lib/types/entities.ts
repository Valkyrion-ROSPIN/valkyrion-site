/**
 * Core entity types for ROSPIN25 intelligence platform
 */

export type EntityType = "person" | "organization" | "location" | "event" | "asset";

export type ClassificationLevel = "U" | "C" | "S" | "TS";

export type EntityStatus = "active" | "inactive" | "archived" | "verified" | "unverified";

/**
 * Base entity interface - all entities extend this
 */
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
  confidence: number; // 0-100 confidence score
  metadata: Record<string, any>;
}

/**
 * Person entity
 */
export interface PersonEntity extends BaseEntity {
  type: "person";
  aliases: string[];
  dateOfBirth?: string;
  placeOfBirth?: string;
  nationality: string[];
  occupation?: string;
  affiliations: string[]; // IDs of related organizations
  knownAssociates: string[]; // IDs of related persons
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

/**
 * Organization entity
 */
export interface OrganizationEntity extends BaseEntity {
  type: "organization";
  aliases: string[];
  orgType: "government" | "military" | "corporate" | "ngo" | "criminal" | "terrorist" | "other";
  founded?: string;
  headquarters?: string; // Location ID
  leadership: string[]; // Person IDs
  subsidiaries: string[]; // Organization IDs
  parentOrg?: string; // Organization ID
  industry?: string;
  employees?: number;
}

/**
 * Location entity
 */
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
  parentLocation?: string; // Location ID
  strategic: boolean;
  controlled_by?: string; // Organization or Person ID
}

/**
 * Event entity
 */
export interface EventEntity extends BaseEntity {
  type: "event";
  eventType: "meeting" | "operation" | "incident" | "transaction" | "communication" | "movement";
  startDate: string;
  endDate?: string;
  location?: string; // Location ID
  participants: string[]; // Person or Organization IDs
  description: string;
  significance: "low" | "medium" | "high" | "critical";
  relatedEvents: string[]; // Event IDs
}

/**
 * Asset entity
 */
export interface AssetEntity extends BaseEntity {
  type: "asset";
  assetType: "vehicle" | "weapon" | "technology" | "financial" | "document" | "digital";
  serialNumber?: string;
  owner?: string; // Person or Organization ID
  currentLocation?: string; // Location ID
  value?: {
    amount: number;
    currency: string;
  };
  specifications?: Record<string, any>;
  lastSeen?: string;
}

/**
 * Union type for all entities
 */
export type Entity = PersonEntity | OrganizationEntity | LocationEntity | EventEntity | AssetEntity;

/**
 * Entity relationship
 */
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

/**
 * Entity activity log
 */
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

/**
 * Search/filter params
 */
export interface EntitySearchParams {
  query?: string;
  types?: EntityType[];
  classification?: ClassificationLevel[];
  status?: EntityStatus[];
  tags?: string[];
  dateFrom?: string;
  dateTo?: string;
  limit?: number;
  offset?: number;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
}

/**
 * Entity list response
 */
export interface EntityListResponse<T extends Entity = Entity> {
  entities: T[];
  total: number;
  page: number;
  pageSize: number;
  hasMore: boolean;
}
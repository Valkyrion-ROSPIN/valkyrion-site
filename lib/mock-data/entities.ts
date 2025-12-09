import { PersonEntity, OrganizationEntity, LocationEntity, EventEntity, AssetEntity } from "@/lib/types/entities";

/**
 * Mock entity data for ROSPIN25 demo
 */

export const mockPersonEntity: PersonEntity = {
  id: "PERS-001234",
  type: "person",
  name: "Viktor Petrov",
  classification: "TS",
  status: "active",
  createdAt: "2024-01-15T10:30:00Z",
  updatedAt: "2024-11-25T14:30:00Z",
  createdBy: "Agent Anderson",
  tags: ["high-priority", "surveillance", "financial-crimes"],
  confidence: 85,
  metadata: {
    description: "High-value target with connections to multiple criminal organizations. Known for sophisticated financial fraud operations across European jurisdictions.",
  },
  aliases: ["Viktor Sokolov", "V. Peterson", "The Wolf"],
  dateOfBirth: "1978-03-15",
  placeOfBirth: "Moscow, Russia",
  nationality: ["Russian", "Cyprus"],
  occupation: "CEO, Phantom Holdings Ltd",
  affiliations: ["ORG-000042", "ORG-000087"],
  knownAssociates: ["PERS-000567", "PERS-001892", "PERS-000234"],
  biometrics: {
    photos: ["photo-001.jpg", "photo-002.jpg"],
  },
  contactInfo: {
    phones: ["+357-99-123456", "+44-20-7123-4567"],
    emails: ["vpeterson@phantom-holdings.cy", "viktor.p@secure-mail.com"],
    addresses: ["Limassol Marina, Cyprus", "Knightsbridge, London, UK"],
  },
};

export const mockOrganizationEntity: OrganizationEntity = {
  id: "ORG-000042",
  type: "organization",
  name: "Phantom Holdings Ltd",
  classification: "TS",
  status: "active",
  createdAt: "2023-06-20T08:00:00Z",
  updatedAt: "2024-11-24T16:45:00Z",
  createdBy: "Agent Smith",
  tags: ["shell-company", "money-laundering", "offshore"],
  confidence: 92,
  metadata: {
    description: "Suspected shell company used for money laundering operations. Multiple offshore subsidiaries and complex ownership structure.",
  },
  aliases: ["Phantom Holdings Limited", "PH Ltd", "PHG International"],
  orgType: "corporate",
  founded: "2019-04-01",
  headquarters: "LOC-000127",
  leadership: ["PERS-001234", "PERS-000567"],
  subsidiaries: ["ORG-000087", "ORG-000156"],
  industry: "Financial Services",
  employees: 23,
};

export const mockLocationEntity: LocationEntity = {
  id: "LOC-000127",
  type: "location",
  name: "District 7 Safe House",
  classification: "S",
  status: "active",
  createdAt: "2024-02-10T12:00:00Z",
  updatedAt: "2024-11-23T09:15:00Z",
  createdBy: "Agent Johnson",
  tags: ["safehouse", "surveillance-target", "high-security"],
  confidence: 78,
  metadata: {
    description: "Known safehouse used by multiple suspects. Under active surveillance.",
  },
  aliases: ["The Warehouse", "Site 7G"],
  locationType: "building",
  coordinates: {
    latitude: 51.5074,
    longitude: -0.1278,
    altitude: 10,
  },
  address: {
    street: "142 Industrial Road",
    city: "London",
    country: "United Kingdom",
    postalCode: "E1 8XX",
  },
  strategic: true,
  controlled_by: "ORG-000042",
};

export const mockEventEntity: EventEntity = {
  id: "EVT-000089",
  type: "event",
  name: "Operation Nightfall Meeting",
  classification: "TS",
  status: "verified",
  createdAt: "2024-11-20T14:30:00Z",
  updatedAt: "2024-11-25T11:20:00Z",
  createdBy: "Agent Williams",
  tags: ["covert-meeting", "high-priority", "operation-nightfall"],
  confidence: 88,
  metadata: {
    description: "Covert meeting between multiple high-value targets. Intelligence suggests planning of major financial operation.",
  },
  eventType: "meeting",
  startDate: "2024-11-18T19:00:00Z",
  endDate: "2024-11-18T22:30:00Z",
  location: "LOC-000127",
  participants: ["PERS-001234", "PERS-000567", "ORG-000042"],
  description: "Encrypted communications intercepted prior to meeting. Three vehicles observed entering location. Meeting lasted approximately 3.5 hours.",
  significance: "critical",
  relatedEvents: ["EVT-000056", "EVT-000072"],
};

export const mockAssetEntity: AssetEntity = {
  id: "AST-000456",
  type: "asset",
  name: "Yacht - 'Sea Shadow'",
  classification: "S",
  status: "active",
  createdAt: "2024-03-05T16:00:00Z",
  updatedAt: "2024-11-22T13:45:00Z",
  createdBy: "Agent Davis",
  tags: ["luxury-asset", "mobile", "surveillance-target"],
  confidence: 76,
  metadata: {
    description: "120ft luxury yacht registered in Panama. Suspected use in smuggling operations.",
  },
  assetType: "vehicle",
  serialNumber: "IMO-9876543",
  owner: "ORG-000042",
  currentLocation: "LOC-000298",
  value: {
    amount: 15000000,
    currency: "USD",
  },
  specifications: {
    make: "Sunseeker",
    model: "120 Yacht",
    year: 2020,
    flag: "Panama",
    homePort: "Limassol",
  },
  lastSeen: "2024-11-20T08:30:00Z",
};

// Export all mock entities as array
export const mockEntities = [
  mockPersonEntity,
  mockOrganizationEntity,
  mockLocationEntity,
  mockEventEntity,
  mockAssetEntity,
];

// Helper to get entity by ID
export function getMockEntityById(id: string) {
  return mockEntities.find((e) => e.id === id);
}
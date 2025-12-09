export type MockTask = {
  id: string;
  title: string;
  description?: string;
  status: string;
  priority: string;
  createdAt: string;
  updatedAt: string;
  dueAt?: string;
  createdById: string;
  createdBy: {
    id: string;
    name: string;
    email: string;
  };
  assignedToUserId?: string | null;
  assignedToUser?: {
    id: string;
    name: string;
    email: string;
  } | null;
  assignedToDivisionId?: string | null;
  assignedToDivision?: {
    id: string;
    name: string;
    code: string;
  } | null;
  missionId?: string | null;
  mission?: any;
  alertId?: string | null;
  alert?: any;
};

export const mockTasks: MockTask[] = [
  {
    id: "task-001",
    title: "Validate thermal anomaly – deploy UAV",
    description: "Deploy UAV to verify thermal signature and assess threat level",
    status: "OPEN",
    priority: "CRITICAL",
    createdAt: "2025-11-14T10:00:00Z",
    updatedAt: "2025-11-14T10:00:00Z",
    dueAt: "2025-11-15T18:00:00Z",
    createdById: "user-commander-001",
    createdBy: {
      id: "user-commander-001",
      name: "Eastern Commander",
      email: "commander.east@valkyrion.ops",
    },
    assignedToDivisionId: "div-bs-001",
    assignedToDivision: {
      id: "div-bs-001",
      name: "Black Sea Task Force",
      code: "BS-TF",
    },
    alertId: "ALERT-UA-003",
    missionId: "mission-001",
  },
  {
    id: "task-002",
    title: "Correlate AIS tracks with SAR detections",
    description: "Cross-reference Automatic Identification System data with Synthetic Aperture Radar detections",
    status: "IN_PROGRESS",
    priority: "HIGH",
    createdAt: "2025-11-14T11:00:00Z",
    updatedAt: "2025-11-14T13:00:00Z",
    dueAt: "2025-11-16T12:00:00Z",
    createdById: "user-commander-001",
    createdBy: {
      id: "user-commander-001",
      name: "Eastern Commander",
      email: "commander.east@valkyrion.ops",
    },
    assignedToUserId: "user-analyst-001",
    assignedToUser: {
      id: "user-analyst-001",
      name: "Black Sea Analyst",
      email: "analyst.bs@valkyrion.ops",
    },
    alertId: "ALERT-UA-004",
    missionId: "mission-001",
  },
  {
    id: "task-003",
    title: "Notify local authorities about ground activity",
    description: "Coordinate with local law enforcement regarding suspicious vehicle activity",
    status: "OPEN",
    priority: "MEDIUM",
    createdAt: "2025-11-14T12:00:00Z",
    updatedAt: "2025-11-14T12:00:00Z",
    createdById: "user-analyst-001",
    createdBy: {
      id: "user-analyst-001",
      name: "Black Sea Analyst",
      email: "analyst.bs@valkyrion.ops",
    },
    assignedToDivisionId: "div-east-001",
    assignedToDivision: {
      id: "div-east-001",
      name: "Eastern Command",
      code: "EAST-CMD",
    },
    alertId: "ALERT-MD-005",
    missionId: "mission-001",
  },
  {
    id: "task-004",
    title: "Analyze convoy composition and route",
    description: "Identify vehicle types and predict destination based on movement pattern",
    status: "IN_PROGRESS",
    priority: "HIGH",
    createdAt: "2025-11-14T08:45:00Z",
    updatedAt: "2025-11-14T14:30:00Z",
    dueAt: "2025-11-15T10:00:00Z",
    createdById: "user-commander-001",
    createdBy: {
      id: "user-commander-001",
      name: "Eastern Commander",
      email: "commander.east@valkyrion.ops",
    },
    assignedToUserId: "user-analyst-003",
    assignedToUser: {
      id: "user-analyst-003",
      name: "Geospatial Analyst",
      email: "analyst.geo@valkyrion.ops",
    },
    alertId: "ALERT-RO-001",
    missionId: "mission-001",
  },
  {
    id: "task-005",
    title: "Monitor construction site progress",
    description: "Track daily construction activity and identify purpose of new structures",
    status: "OPEN",
    priority: "MEDIUM",
    createdAt: "2025-11-14T10:30:00Z",
    updatedAt: "2025-11-14T10:30:00Z",
    createdById: "user-analyst-001",
    createdBy: {
      id: "user-analyst-001",
      name: "Black Sea Analyst",
      email: "analyst.bs@valkyrion.ops",
    },
    assignedToDivisionId: "div-bs-001",
    assignedToDivision: {
      id: "div-bs-001",
      name: "Black Sea Task Force",
      code: "BS-TF",
    },
    alertId: "ALERT-UA-002",
    missionId: "mission-001",
  },
  {
    id: "task-006",
    title: "Investigate shipping pattern anomalies",
    description: "Analyze why tankers are holding in non-standard anchorage areas",
    status: "BLOCKED",
    priority: "LOW",
    createdAt: "2025-11-14T18:00:00Z",
    updatedAt: "2025-11-14T18:00:00Z",
    createdById: "user-analyst-001",
    createdBy: {
      id: "user-analyst-001",
      name: "Black Sea Analyst",
      email: "analyst.bs@valkyrion.ops",
    },
    assignedToUserId: "user-analyst-001",
    assignedToUser: {
      id: "user-analyst-001",
      name: "Black Sea Analyst",
      email: "analyst.bs@valkyrion.ops",
    },
    alertId: "ALERT-BG-008",
    missionId: "mission-001",
  },
  {
    id: "task-007",
    title: "Verify airfield activity",
    description: "Confirm nature of thermal plume and aircraft activity",
    status: "DONE",
    priority: "HIGH",
    createdAt: "2025-11-14T16:15:00Z",
    updatedAt: "2025-11-14T17:45:00Z",
    createdById: "user-commander-001",
    createdBy: {
      id: "user-commander-001",
      name: "Eastern Commander",
      email: "commander.east@valkyrion.ops",
    },
    assignedToUserId: "user-analyst-003",
    assignedToUser: {
      id: "user-analyst-003",
      name: "Geospatial Analyst",
      email: "analyst.geo@valkyrion.ops",
    },
    alertId: "ALERT-UA-007",
    missionId: "mission-001",
  },
];



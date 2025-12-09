export type MockUser = {
  id: string;
  email: string;
  name: string;
  role: string;
  status: string;
  divisionId?: string | null;
  division?: {
    id: string;
    name: string;
    code: string;
  } | null;
  _count?: {
    tasksCreated: number;
    tasksAssigned: number;
    auditLogs: number;
  };
};

export const mockUsers: MockUser[] = [
  {
    id: "user-admin-001",
    email: "admin@valkyrion.ops",
    name: "System Administrator",
    role: "ADMIN",
    status: "ACTIVE",
    divisionId: null,
    division: null,
    _count: {
      tasksCreated: 45,
      tasksAssigned: 12,
      auditLogs: 234,
    },
  },
  {
    id: "user-commander-001",
    email: "commander.east@valkyrion.ops",
    name: "Eastern Commander",
    role: "COMMANDER",
    status: "ACTIVE",
    divisionId: "div-east-001",
    division: {
      id: "div-east-001",
      name: "Eastern Command",
      code: "EAST-CMD",
    },
    _count: {
      tasksCreated: 28,
      tasksAssigned: 8,
      auditLogs: 156,
    },
  },
  {
    id: "user-analyst-001",
    email: "analyst.bs@valkyrion.ops",
    name: "Black Sea Analyst",
    role: "ANALYST",
    status: "ACTIVE",
    divisionId: "div-bs-001",
    division: {
      id: "div-bs-001",
      name: "Black Sea Task Force",
      code: "BS-TF",
    },
    _count: {
      tasksCreated: 15,
      tasksAssigned: 22,
      auditLogs: 89,
    },
  },
  {
    id: "user-analyst-002",
    email: "analyst.sigint@valkyrion.ops",
    name: "SIGINT Analyst",
    role: "ANALYST",
    status: "ACTIVE",
    divisionId: "div-cyb-001",
    division: {
      id: "div-cyb-001",
      name: "Cyber & SIGINT Cell",
      code: "CYB-SIG",
    },
    _count: {
      tasksCreated: 8,
      tasksAssigned: 18,
      auditLogs: 67,
    },
  },
  {
    id: "user-viewer-001",
    email: "viewer.demo@valkyrion.ops",
    name: "Demo Viewer",
    role: "VIEWER",
    status: "ACTIVE",
    divisionId: "div-bs-001",
    division: {
      id: "div-bs-001",
      name: "Black Sea Task Force",
      code: "BS-TF",
    },
    _count: {
      tasksCreated: 0,
      tasksAssigned: 0,
      auditLogs: 12,
    },
  },
  {
    id: "user-commander-002",
    email: "commander.west@valkyrion.ops",
    name: "Western Commander",
    role: "COMMANDER",
    status: "ACTIVE",
    divisionId: "div-west-001",
    division: {
      id: "div-west-001",
      name: "Western Command",
      code: "WEST-CMD",
    },
    _count: {
      tasksCreated: 32,
      tasksAssigned: 15,
      auditLogs: 178,
    },
  },
  {
    id: "user-analyst-003",
    email: "analyst.geo@valkyrion.ops",
    name: "Geospatial Analyst",
    role: "ANALYST",
    status: "ACTIVE",
    divisionId: "div-east-001",
    division: {
      id: "div-east-001",
      name: "Eastern Command",
      code: "EAST-CMD",
    },
    _count: {
      tasksCreated: 12,
      tasksAssigned: 25,
      auditLogs: 98,
    },
  },
  {
    id: "user-viewer-002",
    email: "viewer.ops@valkyrion.ops",
    name: "Operations Viewer",
    role: "VIEWER",
    status: "INACTIVE",
    divisionId: "div-east-001",
    division: {
      id: "div-east-001",
      name: "Eastern Command",
      code: "EAST-CMD",
    },
    _count: {
      tasksCreated: 0,
      tasksAssigned: 0,
      auditLogs: 5,
    },
  },
];



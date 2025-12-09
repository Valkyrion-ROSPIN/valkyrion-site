export type MockMission = {
  id: string;
  name: string;
  code: string;
  description: string;
  status: string;
  startTime: string;
  endTime?: string | null;
  divisionId: string;
  division: {
    id: string;
    name: string;
    code: string;
  };
  _count?: {
    aois: number;
    alerts: number;
    tasks: number;
  };
};

export const mockMissions: MockMission[] = [
  {
    id: "mission-001",
    name: "Black Sea Theater Monitoring",
    code: "BS-TM-2025-11",
    description: "Comprehensive monitoring of Black Sea region for threat detection and situational awareness",
    status: "ACTIVE",
    startTime: "2025-11-01T00:00:00Z",
    endTime: null,
    divisionId: "div-bs-001",
    division: {
      id: "div-bs-001",
      name: "Black Sea Task Force",
      code: "BS-TF",
    },
    _count: {
      aois: 5,
      alerts: 8,
      tasks: 7,
    },
  },
  {
    id: "mission-002",
    name: "Eastern Border Surveillance",
    code: "EB-SURV-2025-11",
    description: "Continuous surveillance of eastern border regions for unauthorized crossings and military activity",
    status: "ACTIVE",
    startTime: "2025-11-05T00:00:00Z",
    endTime: null,
    divisionId: "div-east-001",
    division: {
      id: "div-east-001",
      name: "Eastern Command",
      code: "EAST-CMD",
    },
    _count: {
      aois: 3,
      alerts: 4,
      tasks: 3,
    },
  },
  {
    id: "mission-003",
    name: "Cyber Intelligence Gathering",
    code: "CYB-INT-2025-11",
    description: "SIGINT and cyber intelligence collection operation",
    status: "ACTIVE",
    startTime: "2025-11-10T00:00:00Z",
    endTime: null,
    divisionId: "div-cyb-001",
    division: {
      id: "div-cyb-001",
      name: "Cyber & SIGINT Cell",
      code: "CYB-SIG",
    },
    _count: {
      aois: 2,
      alerts: 2,
      tasks: 2,
    },
  },
];



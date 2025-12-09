export type MockDivision = {
  id: string;
  name: string;
  code: string;
  parentId?: string | null;
  parent?: {
    id: string;
    name: string;
    code: string;
  } | null;
  children?: MockDivision[];
  users?: any[];
  missions?: any[];
  _count?: {
    users: number;
    missions: number;
  };
};

export const mockDivisions: MockDivision[] = [
  {
    id: "div-east-001",
    name: "Eastern Command",
    code: "EAST-CMD",
    parentId: null,
    parent: null,
    children: [
      {
        id: "div-bs-001",
        name: "Black Sea Task Force",
        code: "BS-TF",
        parentId: "div-east-001",
        _count: { users: 2, missions: 3 },
      },
      {
        id: "div-cyb-001",
        name: "Cyber & SIGINT Cell",
        code: "CYB-SIG",
        parentId: "div-east-001",
        _count: { users: 1, missions: 2 },
      },
    ],
    _count: { users: 3, missions: 5 },
  },
  {
    id: "div-west-001",
    name: "Western Command",
    code: "WEST-CMD",
    parentId: null,
    parent: null,
    children: [],
    _count: { users: 1, missions: 2 },
  },
  {
    id: "div-bs-001",
    name: "Black Sea Task Force",
    code: "BS-TF",
    parentId: "div-east-001",
    parent: {
      id: "div-east-001",
      name: "Eastern Command",
      code: "EAST-CMD",
    },
    children: [],
    _count: { users: 2, missions: 3 },
  },
  {
    id: "div-cyb-001",
    name: "Cyber & SIGINT Cell",
    code: "CYB-SIG",
    parentId: "div-east-001",
    parent: {
      id: "div-east-001",
      name: "Eastern Command",
      code: "EAST-CMD",
    },
    children: [],
    _count: { users: 1, missions: 2 },
  },
];



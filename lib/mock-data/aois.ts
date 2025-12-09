import type { AOI } from '@/lib/types/aois';

export const AOIS: AOI[] = [
  {
    id: "aoi-border-east",
    name: "Border AOI East",
    lat: 45.18,
    lon: 28.84,
    linksTo: ["aoi-black-sea-port"],
  },
  {
    id: "aoi-black-sea-port",
    name: "Black Sea Port",
    lat: 44.17,
    lon: 28.65,
    linksTo: ["aoi-border-east", "aoi-pipeline-north"],
  },
  {
    id: "aoi-pipeline-north",
    name: "Pipeline North",
    lat: 46.1,
    lon: 27.21,
  },
];

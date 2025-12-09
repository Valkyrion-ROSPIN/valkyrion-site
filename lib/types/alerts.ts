export type AlertSeverity = 'low' | 'medium' | 'high' | 'critical';

export type AlertCategory = 'construction' | 'vehicles' | 'thermal' | 'ship';

export type Alert = {
  id: string;
  title: string;
  description: string;
  aoiName: string;
  lat: number;
  lon: number;
  time: string; // ISO timestamp
  severity: AlertSeverity;
  category: AlertCategory;
  status?: string; // NEW, ACKNOWLEDGED, RESOLVED
  missionId?: string;
  aoiId?: string;
  task?: any;
  mission?: any;
  aoi?: any;
};


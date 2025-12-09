import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting seed...');

  // Helper to generate random date between two dates
  const randomDateBetween = (start: Date, end: Date) => {
    return new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()));
  };

  // Define date ranges for recent data (6 months ago to a few minutes ago)
  const now = new Date();
  const sixMonthsAgo = new Date(now.getTime() - 6 * 30 * 24 * 60 * 60 * 1000);
  const oneMonthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
  const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
  const fewMinutesAgo = new Date(now.getTime() - 5 * 60 * 1000); // 5 minutes ago

  // Clear existing data (in correct order to respect foreign keys)
  try {
    await prisma.auditLog.deleteMany();
    await prisma.task.deleteMany();
    await prisma.alert.deleteMany();
    await prisma.aOI.deleteMany();
    await prisma.mission.deleteMany();
    await prisma.satellite.deleteMany();
    await prisma.user.deleteMany();
    await prisma.division.deleteMany();
    console.log('✅ Cleared existing data');
  } catch (error) {
    console.error('⚠️  Error clearing data (continuing anyway):', error);
  }

  // Create Divisions (hierarchical structure)
  console.log('Creating divisions...');
  const easternCommand = await prisma.division.create({
    data: {
      name: 'Eastern Command',
      code: 'EAST-CMD',
    },
  });

  const westernCommand = await prisma.division.create({
    data: {
      name: 'Western Command',
      code: 'WEST-CMD',
    },
  });

  const centralCommand = await prisma.division.create({
    data: {
      name: 'Central Command',
      code: 'CENT-CMD',
    },
  });

  const blackSeaTaskForce = await prisma.division.create({
    data: {
      name: 'Black Sea Task Force',
      code: 'BS-TF',
      parentId: easternCommand.id,
    },
  });

  const cyberSigintCell = await prisma.division.create({
    data: {
      name: 'Cyber & SIGINT Cell',
      code: 'CYB-SIG',
      parentId: easternCommand.id,
    },
  });

  const maritimeOps = await prisma.division.create({
    data: {
      name: 'Maritime Operations',
      code: 'MAR-OPS',
      parentId: easternCommand.id,
    },
  });

  const airOps = await prisma.division.create({
    data: {
      name: 'Air Operations',
      code: 'AIR-OPS',
      parentId: westernCommand.id,
    },
  });

  const groundOps = await prisma.division.create({
    data: {
      name: 'Ground Operations',
      code: 'GRD-OPS',
      parentId: westernCommand.id,
    },
  });

  const intelAnalysis = await prisma.division.create({
    data: {
      name: 'Intelligence Analysis',
      code: 'INT-ANL',
      parentId: centralCommand.id,
    },
  });

  const logistics = await prisma.division.create({
    data: {
      name: 'Logistics & Support',
      code: 'LOG-SUP',
      parentId: centralCommand.id,
    },
  });

  const uavSquadron = await prisma.division.create({
    data: {
      name: 'UAV Squadron Alpha',
      code: 'UAV-ALP',
      parentId: airOps.id,
    },
  });

  const uavSquadronBeta = await prisma.division.create({
    data: {
      name: 'UAV Squadron Beta',
      code: 'UAV-BET',
      parentId: airOps.id,
    },
  });

  const coastalWatch = await prisma.division.create({
    data: {
      name: 'Coastal Watch Unit',
      code: 'CST-WCH',
      parentId: maritimeOps.id,
    },
  });

  const borderPatrol = await prisma.division.create({
    data: {
      name: 'Border Patrol Unit',
      code: 'BRD-PTL',
      parentId: groundOps.id,
    },
  });

  // Create Users (Personnel)
  console.log('Creating users...');
  const passwordHash = await bcrypt.hash('Password123!', 10);
  const adminPasswordHash = await bcrypt.hash('Admin123!', 10);
  const commanderPasswordHash = await bcrypt.hash('Commander123!', 10);
  const analystPasswordHash = await bcrypt.hash('Analyst123!', 10);
  const viewerPasswordHash = await bcrypt.hash('Viewer123!', 10);

  await prisma.user.create({
    data: {
      email: 'admin@valkyrion.ops',
      passwordHash: adminPasswordHash,
      name: 'System Administrator',
      role: 'ADMIN',
      divisionId: easternCommand.id,
    },
  });

  const commanderEast = await prisma.user.create({
    data: {
      email: 'commander.east@valkyrion.ops',
      passwordHash: commanderPasswordHash,
      name: 'Commander East',
      role: 'COMMANDER',
      divisionId: easternCommand.id,
    },
  });

  const commanderWest = await prisma.user.create({
    data: {
      email: 'commander.west@valkyrion.ops',
      passwordHash: commanderPasswordHash,
      name: 'Commander West',
      role: 'COMMANDER',
      divisionId: westernCommand.id,
    },
  });

  const commanderCentral = await prisma.user.create({
    data: {
      email: 'commander.central@valkyrion.ops',
      passwordHash: commanderPasswordHash,
      name: 'Commander Central',
      role: 'COMMANDER',
      divisionId: centralCommand.id,
    },
  });

  const analystBS = await prisma.user.create({
    data: {
      email: 'analyst.bs@valkyrion.ops',
      passwordHash: analystPasswordHash,
      name: 'Black Sea Analyst',
      role: 'ANALYST',
      divisionId: blackSeaTaskForce.id,
    },
  });

  const analystMaritime = await prisma.user.create({
    data: {
      email: 'analyst.maritime@valkyrion.ops',
      passwordHash: analystPasswordHash,
      name: 'Maritime Analyst',
      role: 'ANALYST',
      divisionId: maritimeOps.id,
    },
  });

  const analystAir = await prisma.user.create({
    data: {
      email: 'analyst.air@valkyrion.ops',
      passwordHash: analystPasswordHash,
      name: 'Air Operations Analyst',
      role: 'ANALYST',
      divisionId: airOps.id,
    },
  });

  const analystIntel = await prisma.user.create({
    data: {
      email: 'analyst.intel@valkyrion.ops',
      passwordHash: analystPasswordHash,
      name: 'Intelligence Analyst',
      role: 'ANALYST',
      divisionId: intelAnalysis.id,
    },
  });

  const analystCyber = await prisma.user.create({
    data: {
      email: 'analyst.cyber@valkyrion.ops',
      passwordHash: analystPasswordHash,
      name: 'Cyber Analyst',
      role: 'ANALYST',
      divisionId: cyberSigintCell.id,
    },
  });

  await prisma.user.create({
    data: {
      email: 'viewer.demo@valkyrion.ops',
      passwordHash: viewerPasswordHash,
      name: 'Demo Viewer',
      role: 'VIEWER',
      divisionId: blackSeaTaskForce.id,
    },
  });

  // Additional personnel
  const uavOperator1 = await prisma.user.create({
    data: {
      email: 'uav.operator1@valkyrion.ops',
      passwordHash: passwordHash,
      name: 'UAV Operator Alpha-1',
      role: 'ANALYST',
      divisionId: uavSquadron.id,
    },
  });

  const uavOperator2 = await prisma.user.create({
    data: {
      email: 'uav.operator2@valkyrion.ops',
      passwordHash: passwordHash,
      name: 'UAV Operator Alpha-2',
      role: 'ANALYST',
      divisionId: uavSquadron.id,
    },
  });

  const uavOperator3 = await prisma.user.create({
    data: {
      email: 'uav.operator3@valkyrion.ops',
      passwordHash: passwordHash,
      name: 'UAV Operator Beta-1',
      role: 'ANALYST',
      divisionId: uavSquadronBeta.id,
    },
  });

  const coastalWatchOfficer = await prisma.user.create({
    data: {
      email: 'coastal.watch@valkyrion.ops',
      passwordHash: passwordHash,
      name: 'Coastal Watch Officer',
      role: 'ANALYST',
      divisionId: coastalWatch.id,
    },
  });

  const borderPatrolOfficer = await prisma.user.create({
    data: {
      email: 'border.patrol@valkyrion.ops',
      passwordHash: passwordHash,
      name: 'Border Patrol Officer',
      role: 'ANALYST',
      divisionId: borderPatrol.id,
    },
  });

  const logisticsOfficer = await prisma.user.create({
    data: {
      email: 'logistics.officer@valkyrion.ops',
      passwordHash: passwordHash,
      name: 'Logistics Officer',
      role: 'ANALYST',
      divisionId: logistics.id,
    },
  });

  const seniorAnalyst = await prisma.user.create({
    data: {
      email: 'senior.analyst@valkyrion.ops',
      passwordHash: analystPasswordHash,
      name: 'Senior Intelligence Analyst',
      role: 'ANALYST',
      divisionId: intelAnalysis.id,
    },
  });

  const sigintSpecialist = await prisma.user.create({
    data: {
      email: 'sigint.specialist@valkyrion.ops',
      passwordHash: analystPasswordHash,
      name: 'SIGINT Specialist',
      role: 'ANALYST',
      divisionId: cyberSigintCell.id,
    },
  });

  await prisma.user.create({
    data: {
      email: 'viewer1@valkyrion.ops',
      passwordHash: viewerPasswordHash,
      name: 'Viewer Account 1',
      role: 'VIEWER',
      divisionId: easternCommand.id,
    },
  });

  await prisma.user.create({
    data: {
      email: 'viewer2@valkyrion.ops',
      passwordHash: viewerPasswordHash,
      name: 'Viewer Account 2',
      role: 'VIEWER',
      divisionId: westernCommand.id,
    },
  });

  // Create Missions with recent start times (last 6 months to 1 month ago)
  console.log('Creating missions...');

  const missionBS = await prisma.mission.create({
    data: {
      name: 'Black Sea Corridor Monitoring',
      code: 'MSC-BS-01',
      description: 'Monitoring thermal and maritime anomalies along the Black Sea corridor',
      divisionId: blackSeaTaskForce.id,
      startTime: randomDateBetween(sixMonthsAgo, oneMonthAgo),
      status: 'ACTIVE',
    },
  });

  const missionMaritime = await prisma.mission.create({
    data: {
      name: 'Maritime Traffic Analysis',
      code: 'MSC-MAR-02',
      description: 'Comprehensive analysis of maritime traffic patterns and anomalies',
      divisionId: maritimeOps.id,
      startTime: randomDateBetween(sixMonthsAgo, oneMonthAgo),
      status: 'ACTIVE',
    },
  });

  const missionAir = await prisma.mission.create({
    data: {
      name: 'Airspace Surveillance',
      code: 'MSC-AIR-03',
      description: 'Continuous airspace monitoring and threat detection',
      divisionId: airOps.id,
      startTime: randomDateBetween(sixMonthsAgo, oneMonthAgo),
      status: 'ACTIVE',
    },
  });

  const missionBorder = await prisma.mission.create({
    data: {
      name: 'Border Security Operation',
      code: 'MSC-BRD-04',
      description: 'Enhanced border monitoring and patrol operations',
      divisionId: groundOps.id,
      startTime: randomDateBetween(sixMonthsAgo, oneMonthAgo),
      status: 'ACTIVE',
    },
  });

  const missionIntel = await prisma.mission.create({
    data: {
      name: 'Intelligence Gathering Initiative',
      code: 'MSC-INT-05',
      description: 'Multi-source intelligence collection and analysis',
      divisionId: intelAnalysis.id,
      startTime: randomDateBetween(sixMonthsAgo, oneMonthAgo),
      status: 'ACTIVE',
    },
  });

  const missionCyber = await prisma.mission.create({
    data: {
      name: 'Cyber Threat Assessment',
      code: 'MSC-CYB-06',
      description: 'Monitoring and analyzing cyber threats and communications',
      divisionId: cyberSigintCell.id,
      startTime: randomDateBetween(sixMonthsAgo, oneMonthAgo),
      status: 'ACTIVE',
    },
  });

  const missionCoastal = await prisma.mission.create({
    data: {
      name: 'Coastal Defense Watch',
      code: 'MSC-CST-07',
      description: '24/7 coastal monitoring and early warning system',
      divisionId: coastalWatch.id,
      startTime: randomDateBetween(sixMonthsAgo, oneMonthAgo),
      status: 'ACTIVE',
    },
  });

  const missionUAV = await prisma.mission.create({
    data: {
      name: 'UAV Reconnaissance Campaign',
      code: 'MSC-UAV-08',
      description: 'Extended UAV surveillance operations across multiple AOIs',
      divisionId: uavSquadron.id,
      startTime: randomDateBetween(sixMonthsAgo, oneMonthAgo),
      status: 'ACTIVE',
    },
  });

  // Create AOIs
  console.log('Creating AOIs...');
  const aoiFuelStorage = await prisma.aOI.create({
    data: {
      name: 'Black Sea Fuel Storage',
      description: 'Strategic fuel storage facility',
      lat: 44.17,
      lon: 28.65,
      missionId: missionBS.id,
    },
  });

  const aoiShippingCorridor = await prisma.aOI.create({
    data: {
      name: 'Black Sea Shipping Corridor',
      description: 'Primary shipping lane monitoring zone',
      lat: 43.0,
      lon: 30.0,
      missionId: missionBS.id,
    },
  });

  const aoiPowerSubstation = await prisma.aOI.create({
    data: {
      name: 'Chisinau Power Substation',
      description: 'Critical infrastructure monitoring',
      lat: 47.03,
      lon: 28.83,
      missionId: missionBS.id,
    },
  });

  const aoiPortConstanta = await prisma.aOI.create({
    data: {
      name: 'Port of Constanta',
      description: 'Major commercial port monitoring',
      lat: 44.16,
      lon: 28.64,
      missionId: missionMaritime.id,
    },
  });

  const aoiPortOdessa = await prisma.aOI.create({
    data: {
      name: 'Port of Odessa',
      description: 'Strategic port facility',
      lat: 46.48,
      lon: 30.73,
      missionId: missionMaritime.id,
    },
  });

  const aoiShippingLane = await prisma.aOI.create({
    data: {
      name: 'International Shipping Lane',
      description: 'High-traffic maritime route',
      lat: 43.5,
      lon: 29.5,
      missionId: missionMaritime.id,
    },
  });

  const aoiAirportBucharest = await prisma.aOI.create({
    data: {
      name: 'Bucharest International Airport',
      description: 'Air traffic monitoring zone',
      lat: 44.57,
      lon: 26.10,
      missionId: missionAir.id,
    },
  });

  const aoiAirportChisinau = await prisma.aOI.create({
    data: {
      name: 'Chisinau International Airport',
      description: 'Regional airport surveillance',
      lat: 46.93,
      lon: 28.93,
      missionId: missionAir.id,
    },
  });

  const aoiBorderCrossing1 = await prisma.aOI.create({
    data: {
      name: 'Northern Border Crossing',
      description: 'Primary border checkpoint',
      lat: 48.0,
      lon: 26.5,
      missionId: missionBorder.id,
    },
  });

  const aoiBorderCrossing2 = await prisma.aOI.create({
    data: {
      name: 'Eastern Border Crossing',
      description: 'Secondary border checkpoint',
      lat: 47.5,
      lon: 29.0,
      missionId: missionBorder.id,
    },
  });

  const aoiBorderCrossing3 = await prisma.aOI.create({
    data: {
      name: 'Southern Border Crossing',
      description: 'Tertiary border checkpoint',
      lat: 46.0,
      lon: 28.5,
      missionId: missionBorder.id,
    },
  });

  const aoiCoastalWatch1 = await prisma.aOI.create({
    data: {
      name: 'Coastal Watch Station Alpha',
      description: 'Primary coastal monitoring post',
      lat: 44.2,
      lon: 28.7,
      missionId: missionCoastal.id,
    },
  });

  const aoiCoastalWatch2 = await prisma.aOI.create({
    data: {
      name: 'Coastal Watch Station Beta',
      description: 'Secondary coastal monitoring post',
      lat: 43.8,
      lon: 29.2,
      missionId: missionCoastal.id,
    },
  });

  const aoiMilitaryBase = await prisma.aOI.create({
    data: {
      name: 'Military Base Alpha',
      description: 'Strategic military installation',
      lat: 45.5,
      lon: 27.5,
      missionId: missionIntel.id,
    },
  });

  const aoiCommunicationHub = await prisma.aOI.create({
    data: {
      name: 'Communication Hub',
      description: 'Critical communications infrastructure',
      lat: 47.0,
      lon: 28.5,
      missionId: missionCyber.id,
    },
  });

  const aoiUAVZone1 = await prisma.aOI.create({
    data: {
      name: 'UAV Surveillance Zone 1',
      description: 'Primary UAV reconnaissance area',
      lat: 45.0,
      lon: 28.0,
      missionId: missionUAV.id,
    },
  });

  const aoiUAVZone2 = await prisma.aOI.create({
    data: {
      name: 'UAV Surveillance Zone 2',
      description: 'Secondary UAV reconnaissance area',
      lat: 46.0,
      lon: 29.0,
      missionId: missionUAV.id,
    },
  });

  const aoiUAVZone3 = await prisma.aOI.create({
    data: {
      name: 'UAV Surveillance Zone 3',
      description: 'Tertiary UAV reconnaissance area',
      lat: 44.5,
      lon: 27.5,
      missionId: missionUAV.id,
    },
  });

  const aoiIndustrialZone = await prisma.aOI.create({
    data: {
      name: 'Industrial Zone Monitoring',
      description: 'Critical industrial infrastructure',
      lat: 46.5,
      lon: 28.0,
      missionId: missionBS.id,
    },
  });

  const aoiRailwayHub = await prisma.aOI.create({
    data: {
      name: 'Railway Transportation Hub',
      description: 'Major railway junction monitoring',
      lat: 47.2,
      lon: 28.4,
      missionId: missionIntel.id,
    },
  });

  // Create Satellites (constellation for Black Sea operations)
  console.log('Creating satellites...');
  const satelliteColors: Record<string, string> = {
    SAR: '#3b82f6', // blue
    EO: '#10b981',  // green
    RF: '#f59e0b',  // amber
    MSI: '#8b5cf6', // purple
  };

  // 3x SAR satellites over Black Sea
  await prisma.satellite.create({
    data: {
      name: 'SAR-BS-01',
      noradId: '55001',
      type: 'SAR',
      orbitAlt: 700000, // 700km
      inclination: 98.5, // sun-synchronous
      raan: 45.0,
      color: satelliteColors.SAR,
    },
  });

  await prisma.satellite.create({
    data: {
      name: 'SAR-BS-02',
      noradId: '55002',
      type: 'SAR',
      orbitAlt: 700000,
      inclination: 98.5,
      raan: 135.0, // offset by 90 degrees
      color: satelliteColors.SAR,
    },
  });

  await prisma.satellite.create({
    data: {
      name: 'SAR-BS-03',
      noradId: '55003',
      type: 'SAR',
      orbitAlt: 700000,
      inclination: 98.5,
      raan: 225.0, // offset by 90 degrees
      color: satelliteColors.SAR,
    },
  });

  // 2x EO satellites
  await prisma.satellite.create({
    data: {
      name: 'EO-INT-01',
      noradId: '55004',
      type: 'EO',
      orbitAlt: 500000, // 500km
      inclination: 97.8,
      raan: 60.0,
      color: satelliteColors.EO,
    },
  });

  await prisma.satellite.create({
    data: {
      name: 'EO-INT-02',
      noradId: '55005',
      type: 'EO',
      orbitAlt: 500000,
      inclination: 97.8,
      raan: 150.0,
      color: satelliteColors.EO,
    },
  });

  // 1-2 RF satellites
  await prisma.satellite.create({
    data: {
      name: 'RF-SIG-01',
      noradId: '55006',
      type: 'RF',
      orbitAlt: 600000, // 600km
      inclination: 98.2,
      raan: 30.0,
      color: satelliteColors.RF,
    },
  });

  await prisma.satellite.create({
    data: {
      name: 'RF-SIG-02',
      noradId: '55007',
      type: 'RF',
      orbitAlt: 600000,
      inclination: 98.2,
      raan: 120.0,
      color: satelliteColors.RF,
    },
  });

  // Create Alerts (many more)
  console.log('Creating alerts...');
  const alertSeverities = ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'];
  const alertStatuses = ['NEW', 'IN_PROGRESS', 'RESOLVED', 'ARCHIVED'];
  
  const aois = [
    aoiFuelStorage, aoiShippingCorridor, aoiPowerSubstation, aoiPortConstanta,
    aoiPortOdessa, aoiShippingLane, aoiAirportBucharest, aoiAirportChisinau,
    aoiBorderCrossing1, aoiBorderCrossing2, aoiBorderCrossing3, aoiCoastalWatch1,
    aoiCoastalWatch2, aoiMilitaryBase, aoiCommunicationHub, aoiUAVZone1,
    aoiUAVZone2, aoiUAVZone3, aoiIndustrialZone, aoiRailwayHub
  ];

  const missions = [missionBS, missionMaritime, missionAir, missionBorder, missionIntel, missionCyber, missionCoastal, missionUAV];

  const alertTemplates = [
    { title: 'Thermal anomaly detected', category: 'thermal', severity: 'HIGH' },
    { title: 'Unidentified vessel in restricted waters', category: 'ship', severity: 'CRITICAL' },
    { title: 'Suspicious vehicle convoy', category: 'vehicles', severity: 'MEDIUM' },
    { title: 'Unauthorized aircraft approach', category: 'aircraft', severity: 'HIGH' },
    { title: 'Cybersecurity breach attempt', category: 'cyber', severity: 'CRITICAL' },
    { title: 'Encrypted communication detected', category: 'communication', severity: 'MEDIUM' },
    { title: 'Unusual ground movement', category: 'movement', severity: 'LOW' },
    { title: 'Infrastructure tampering detected', category: 'infrastructure', severity: 'HIGH' },
    { title: 'Elevated thermal signature', category: 'thermal', severity: 'MEDIUM' },
    { title: 'Vessel deviating from course', category: 'ship', severity: 'MEDIUM' },
    { title: 'Multiple vehicles at checkpoint', category: 'vehicles', severity: 'LOW' },
    { title: 'Low-flying aircraft detected', category: 'aircraft', severity: 'MEDIUM' },
    { title: 'Network intrusion attempt', category: 'cyber', severity: 'HIGH' },
    { title: 'Suspicious radio transmission', category: 'communication', severity: 'LOW' },
    { title: 'Perimeter breach detected', category: 'movement', severity: 'CRITICAL' },
    { title: 'Power grid anomaly', category: 'infrastructure', severity: 'HIGH' },
    { title: 'Heat signature spike', category: 'thermal', severity: 'LOW' },
    { title: 'Cargo vessel stopped unexpectedly', category: 'ship', severity: 'MEDIUM' },
    { title: 'Military vehicle convoy', category: 'vehicles', severity: 'HIGH' },
    { title: 'Drone activity detected', category: 'aircraft', severity: 'MEDIUM' },
  ];

  const alerts = [];
  // Generate many more alerts distributed across the timeline (6 months ago to a few minutes ago)
  // This ensures different alerts appear as the timeline moves
  const totalAlerts = 200; // Increased from 60 to 200 for better timeline distribution
  
  for (let i = 0; i < totalAlerts; i++) {
    const template = alertTemplates[i % alertTemplates.length];
    const aoi = aois[i % aois.length];
    const mission = missions[i % missions.length];
    const severity = alertSeverities[Math.floor(Math.random() * alertSeverities.length)];
    const status = alertStatuses[Math.floor(Math.random() * alertStatuses.length)];
    
    // Distribute alerts more evenly across the timeline
    // 30% in last 24 hours (very recent)
    // 30% in last 7 days (recent)
    // 20% in last 30 days (moderate)
    // 20% in 30 days to 6 months ago (older)
    const rand = Math.random();
    let detectedAt: Date;
    
    if (rand < 0.3) {
      // Last 24 hours
      const last24h = new Date(now.getTime() - 24 * 60 * 60 * 1000);
      detectedAt = randomDateBetween(last24h, fewMinutesAgo);
    } else if (rand < 0.6) {
      // Last 7 days (excluding last 24h)
      const last7d = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      const last24h = new Date(now.getTime() - 24 * 60 * 60 * 1000);
      detectedAt = randomDateBetween(last7d, last24h);
    } else if (rand < 0.8) {
      // Last 30 days (excluding last 7 days)
      const last30d = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
      const last7d = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      detectedAt = randomDateBetween(last30d, last7d);
    } else {
      // 30 days to 6 months ago
      const last30d = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
      detectedAt = randomDateBetween(sixMonthsAgo, last30d);
    }

    const alert = await prisma.alert.create({
      data: {
        title: `${template.title} - ${i + 1}`,
        description: `${template.title} at ${aoi.name}. Detected at ${detectedAt.toISOString()}. Requires immediate attention.`,
        severity: severity,
        category: template.category,
        detectedAt: detectedAt,
        status: status,
        aoiId: aoi.id,
        missionId: mission.id,
      },
    });
    alerts.push(alert);
  }

  // Create Tasks (many more)
  console.log('Creating tasks...');
  const taskStatuses = ['OPEN', 'IN_PROGRESS', 'BLOCKED', 'DONE'];
  const taskPriorities = ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'];
  
  const taskTemplates = [
    { title: 'Validate thermal anomaly – deploy UAV', priority: 'CRITICAL' },
    { title: 'Correlate AIS tracks with SAR detections', priority: 'HIGH' },
    { title: 'Notify local authorities about ground activity', priority: 'MEDIUM' },
    { title: 'Conduct aerial reconnaissance', priority: 'HIGH' },
    { title: 'Analyze communication intercepts', priority: 'MEDIUM' },
    { title: 'Coordinate with border patrol', priority: 'HIGH' },
    { title: 'Review satellite imagery', priority: 'LOW' },
    { title: 'Deploy ground team for verification', priority: 'CRITICAL' },
    { title: 'Cross-reference intelligence reports', priority: 'MEDIUM' },
    { title: 'Escalate to command center', priority: 'HIGH' },
    { title: 'Monitor ongoing situation', priority: 'LOW' },
    { title: 'Prepare situation report', priority: 'MEDIUM' },
    { title: 'Coordinate with allied forces', priority: 'HIGH' },
    { title: 'Update threat assessment', priority: 'MEDIUM' },
    { title: 'Conduct forensic analysis', priority: 'LOW' },
    { title: 'Deploy countermeasures', priority: 'CRITICAL' },
    { title: 'Document incident details', priority: 'LOW' },
    { title: 'Initiate emergency protocol', priority: 'CRITICAL' },
    { title: 'Review security footage', priority: 'MEDIUM' },
    { title: 'Coordinate media response', priority: 'LOW' },
  ];

  const users = [
    commanderEast, commanderWest, commanderCentral, analystBS, analystMaritime,
    analystAir, analystIntel, analystCyber, uavOperator1, uavOperator2,
    uavOperator3, coastalWatchOfficer, borderPatrolOfficer, logisticsOfficer,
    seniorAnalyst, sigintSpecialist
  ];

  const divisions = [
    blackSeaTaskForce, maritimeOps, airOps, groundOps, intelAnalysis,
    cyberSigintCell, uavSquadron, uavSquadronBeta, coastalWatch, borderPatrol
  ];

  const tasks = [];
  // Generate many more tasks distributed across the timeline
  // This ensures different tasks appear as the timeline moves
  const totalTasks = 120; // Increased from 40 to 120 for better timeline distribution
  
  // Track which alerts already have tasks (alertId is unique in Task model)
  const alertsWithTasks = new Set<string>();
  
  for (let i = 0; i < totalTasks; i++) {
    const template = taskTemplates[i % taskTemplates.length];
    const status = taskStatuses[Math.floor(Math.random() * taskStatuses.length)];
    const priority = taskPriorities[Math.floor(Math.random() * taskPriorities.length)];
    const createdBy = users[Math.floor(Math.random() * users.length)];
    const mission = missions[i % missions.length];
    // Link tasks to alerts, but only if alert doesn't already have a task
    // Since alertId is unique, we can only link one task per alert
    let alert = null;
    if (alerts.length > 0 && Math.random() < 0.6) {
      // Try to find an alert without a task
      const availableAlerts = alerts.filter(a => !alertsWithTasks.has(a.id));
      if (availableAlerts.length > 0) {
        alert = availableAlerts[Math.floor(Math.random() * availableAlerts.length)];
        alertsWithTasks.add(alert.id);
      }
    }
    
    const assignedToUser = Math.random() > 0.5 ? users[Math.floor(Math.random() * users.length)] : null;
    const assignedToDivision = !assignedToUser ? divisions[Math.floor(Math.random() * divisions.length)] : null;
    
    // Distribute tasks more evenly across the timeline
    // 30% in last 24 hours (very recent)
    // 30% in last 7 days (recent)
    // 20% in last 30 days (moderate)
    // 20% in 30 days to 6 months ago (older)
    const rand = Math.random();
    let createdAt: Date;
    
    if (rand < 0.3) {
      // Last 24 hours
      const last24h = new Date(now.getTime() - 24 * 60 * 60 * 1000);
      createdAt = randomDateBetween(last24h, fewMinutesAgo);
    } else if (rand < 0.6) {
      // Last 7 days (excluding last 24h)
      const last7d = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      const last24h = new Date(now.getTime() - 24 * 60 * 60 * 1000);
      createdAt = randomDateBetween(last7d, last24h);
    } else if (rand < 0.8) {
      // Last 30 days (excluding last 7 days)
      const last30d = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
      const last7d = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      createdAt = randomDateBetween(last30d, last7d);
    } else {
      // 30 days to 6 months ago
      const last30d = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
      createdAt = randomDateBetween(sixMonthsAgo, last30d);
    }
    
    const dueAt = status !== 'DONE' ? new Date(createdAt.getTime() + (24 + Math.random() * 72) * 60 * 60 * 1000) : null;

    const task = await prisma.task.create({
      data: {
        title: `${template.title} - Task ${i + 1}`,
        description: `${template.title}. Priority: ${priority}. Status: ${status}.`,
        status: status,
        priority: priority,
        createdById: createdBy.id,
        assignedToUserId: assignedToUser?.id,
        assignedToDivisionId: assignedToDivision?.id,
        missionId: mission.id,
        alertId: alert?.id,
        createdAt: createdAt,
        dueAt: dueAt,
      },
    });
    tasks.push(task);

    // Link task to alert if exists
    if (alert) {
      await prisma.alert.update({
        where: { id: alert.id },
        data: { taskId: task.id },
      });
    }
  }

  // Create Audit Logs
  console.log('Creating audit logs...');
  const auditActions = ['CREATE', 'UPDATE', 'DELETE', 'VIEW', 'ASSIGN', 'ESCALATE'];
  const entityTypes = ['Mission', 'Task', 'Alert', 'User', 'Division', 'AOI'];
  
  // Generate audit logs from 6 months ago to a few minutes ago
  for (let i = 0; i < 50; i++) {
    const actor = users[Math.floor(Math.random() * users.length)];
    const action = auditActions[Math.floor(Math.random() * auditActions.length)];
    const entityType = entityTypes[Math.floor(Math.random() * entityTypes.length)];
    
    let entityId = null;
    let metadata = {};
    
    switch (entityType) {
      case 'Mission':
        entityId = missions[Math.floor(Math.random() * missions.length)].id;
        metadata = { name: 'Mission Operation' };
        break;
      case 'Task':
        if (tasks.length > 0) {
          const task = tasks[Math.floor(Math.random() * tasks.length)];
          entityId = task.id;
          metadata = { title: task.title };
        }
        break;
      case 'Alert':
        if (alerts.length > 0) {
          const alert = alerts[Math.floor(Math.random() * alerts.length)];
          entityId = alert.id;
          metadata = { title: alert.title };
        }
        break;
      case 'User':
        entityId = users[Math.floor(Math.random() * users.length)].id;
        metadata = { email: 'user@valkyrion.ops' };
        break;
      case 'Division':
        entityId = divisions[Math.floor(Math.random() * divisions.length)].id;
        metadata = { name: 'Division' };
        break;
    }

    if (entityId) {
      // Generate random timestamp from 6 months ago to a few minutes ago
      // Bias towards more recent audit logs (last 7 days get 50% of logs)
      const useRecent = Math.random() < 0.5;
      const createdAt = useRecent 
        ? randomDateBetween(sevenDaysAgo, fewMinutesAgo)
        : randomDateBetween(sixMonthsAgo, sevenDaysAgo);
      
      await prisma.auditLog.create({
        data: {
          actorUserId: actor.id,
          action: action,
          entityType: entityType,
          entityId: entityId,
          metadata: JSON.stringify(metadata),
          createdAt: createdAt,
        },
      });
    }
  }

  console.log('✅ Seed completed successfully!');
  console.log('\n📊 Summary:');
  console.log(`  Divisions: ${await prisma.division.count()}`);
  console.log(`  Users: ${await prisma.user.count()}`);
  console.log(`  Missions: ${await prisma.mission.count()}`);
  console.log(`  Satellites: ${await prisma.satellite.count()}`);
  console.log(`  AOIs: ${await prisma.aOI.count()}`);
  console.log(`  Alerts: ${await prisma.alert.count()}`);
  console.log(`  Tasks: ${await prisma.task.count()}`);
  console.log(`  Audit Logs: ${await prisma.auditLog.count()}`);
  console.log('\n📋 Demo Credentials:');
  console.log('  Admin: admin@valkyrion.ops / Admin123!');
  console.log('  Commander: commander.east@valkyrion.ops / Commander123!');
  console.log('  Analyst: analyst.bs@valkyrion.ops / Analyst123!');
  console.log('  Viewer: viewer.demo@valkyrion.ops / Viewer123!');
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

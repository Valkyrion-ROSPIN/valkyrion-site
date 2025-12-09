"use client";

import { useEffect, useRef, useState, useCallback, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { getSatellites, getSatelliteById, getTasks } from "@/lib/api-client";
import type { AOI } from "@/lib/types/aois";

type Satellite = {
  id: string;
  name: string;
  noradId?: string | null;
  type: string;
  orbitAlt?: number | null;
  inclination?: number | null;
  raan?: number | null;
  color?: string | null;
};

type Props = {
  aois: AOI[];
  selectedSatelliteId?: string;
  onSelectSatellite?: (id: string | null) => void;
  selectedTypes?: string[]; // Filter by satellite types (SAR, EO, RF, MSI)
};

export function SatelliteGlobe({
  aois,
  selectedSatelliteId,
  onSelectSatellite,
  selectedTypes = ["SAR", "EO", "RF", "MSI"],
}: Props) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const viewerRef = useRef<any | null>(null);
  const cesiumRef = useRef<any | null>(null);
  const satelliteEntityMapRef = useRef<Map<string, any>>(new Map());
  const [isLoading, setIsLoading] = useState(true);

  // Fetch satellites from API
  const { data: satellites = [], isLoading: satellitesLoading, error: satellitesError } = useQuery({
    queryKey: ["satellites"],
    queryFn: async () => {
      try {
        return await getSatellites();
      } catch (error) {
        console.error('Error in getSatellites:', error);
        throw error;
      }
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
    retry: 1, // Retry once on failure
    onError: (error) => {
      console.error('Satellites query error:', error);
    },
  });

  // Initialize Cesium viewer (only once, never reinit)
  useEffect(() => {
    if (!containerRef.current || viewerRef.current) return;

    let destroyed = false;

    (async () => {
      try {
        const Cesium: any = await import("cesium");
        if (destroyed || !containerRef.current) return;

        cesiumRef.current = Cesium;
        Cesium.buildModuleUrl.setBaseUrl("/Cesium/");
        Cesium.Ion.defaultAccessToken = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJqdGkiOiJhM2RlMjE2Yi1hZjk4LTQ1NmYtYjY5Mi0xNzI2ZjA2NDlkODYiLCJpZCI6MzY0OTM1LCJpYXQiOjE3NjQzNzM2NzB9.CN0t0PFKAEbyNQEC66dlsiyGlEBvXxJvCI5EcrZpzHY';

        // Ensure container has proper dimensions before creating viewer
        if (containerRef.current) {
          containerRef.current.style.width = '100%';
          containerRef.current.style.height = '100%';
        }

        const viewer = new Cesium.Viewer(containerRef.current, {
          animation: false,
          timeline: false,
          geocoder: false,
          homeButton: false,
          sceneModePicker: false,
          navigationHelpButton: false,
          baseLayerPicker: false,
          fullscreenButton: false,
          infoBox: false,
          selectionIndicator: false,
          terrainProvider: await Cesium.createWorldTerrainAsync(),
        });

      // Enable clock animation for continuous satellite movement
      viewer.clock.shouldAnimate = true;
      viewer.clock.multiplier = 60; // 60x speedup for demo
      const startTime = Cesium.JulianDate.now();
      viewer.clock.startTime = startTime;
      viewer.clock.stopTime = Cesium.JulianDate.addDays(startTime, 1, new Cesium.JulianDate());
      viewer.clock.currentTime = startTime;

      // Use Cesium Ion imagery with error handling
      viewer.imageryLayers.removeAll();
      try {
        if (Cesium.IonImageryProvider && Cesium.Ion.defaultAccessToken) {
          const imageryProvider = new Cesium.IonImageryProvider({ assetId: 2 });
          if (imageryProvider && imageryProvider.ready) {
            viewer.imageryLayers.addImageryProvider(imageryProvider);
          } else {
            imageryProvider.readyPromise.then(() => {
              if (!destroyed && viewerRef.current) {
                viewer.imageryLayers.addImageryProvider(imageryProvider);
              }
            }).catch(() => {
              console.warn('Failed to load Ion imagery, using default');
            });
          }
        }
      } catch (error) {
        console.warn('Failed to load Ion imagery, using default:', error);
      }

      // Dark theme styling
      viewer.scene.globe.enableLighting = true;
      viewer.scene.globe.baseColor = Cesium.Color.BLACK;
      viewer.scene.globe.dynamicAtmosphereLighting = true;
      viewer.scene.skyAtmosphere.show = true;
      viewer.scene.skyBox.show = true;
      viewer.scene.backgroundColor = Cesium.Color.BLACK;

      // Set initial camera view (only once on init)
      viewer.camera.setView({
        destination: Cesium.Cartesian3.fromDegrees(30.0, 45.0, 20_000_000),
        orientation: {
          heading: Cesium.Math.toRadians(0),
          pitch: Cesium.Math.toRadians(-0.5),
          roll: 0.0,
        },
      });

      // Click handler for satellite selection
      const clickHandler = new Cesium.ScreenSpaceEventHandler(viewer.scene.canvas);
      clickHandler.setInputAction((movement: any) => {
        const picked = viewer.scene.pick(movement.position);
        if (Cesium.defined(picked) && picked.id) {
          const entityType = picked.id.properties?.entityType?.getValue?.();
          const satelliteId = picked.id.properties?.satelliteId?.getValue?.() ?? picked.id.id;
          
          if (entityType === "satellite" && satelliteId && onSelectSatellite) {
            onSelectSatellite(satelliteId);
          } else if (onSelectSatellite) {
            // Clicked on empty space, deselect
            onSelectSatellite(null);
          }
        }
      }, Cesium.ScreenSpaceEventType.LEFT_CLICK);

        (viewer as any)._valkyrionClickHandler = clickHandler;
        viewerRef.current = viewer;
        
        // Ensure the viewer container is visible and has proper dimensions
        if (containerRef.current) {
          containerRef.current.style.width = '100%';
          containerRef.current.style.height = '100%';
          containerRef.current.style.position = 'relative';
        }
        
        // Force a resize to ensure Cesium renders
        setTimeout(() => {
          if (!destroyed && viewerRef.current) {
            viewerRef.current.resize();
            setIsLoading(false);
            console.log('Cesium viewer initialized successfully');
          }
        }, 200);
      } catch (error) {
        console.error('Error initializing Cesium viewer:', error);
        if (!destroyed) {
          setIsLoading(false);
        }
      }
    })().catch((error) => {
      console.error('Unhandled promise rejection in Cesium initialization:', error);
      if (!destroyed) {
        setIsLoading(false);
      }
    });

    return () => {
      destroyed = true;
      if (viewerRef.current && cesiumRef.current) {
        const viewer: any = viewerRef.current;
        const clickHandler: any = (viewer as any)._valkyrionClickHandler;
        if (clickHandler) clickHandler.destroy();
        viewer.destroy();
      }
      viewerRef.current = null;
      cesiumRef.current = null;
      satelliteEntityMapRef.current.clear();
    };
  }, [onSelectSatellite]); // Only depend on onSelectSatellite, not on data changes

  // Add/update satellites with orbital motion (non-destructive)
  useEffect(() => {
    const viewer: any = viewerRef.current;
    const Cesium: any = cesiumRef.current;
    if (!viewer || !Cesium) {
      console.log('SatelliteGlobe: Viewer or Cesium not ready', { viewer: !!viewer, cesium: !!Cesium });
      return;
    }
    if (satellitesLoading) {
      console.log('SatelliteGlobe: Still loading satellites...');
      return;
    }
    if (satellites.length === 0) {
      console.log('SatelliteGlobe: No satellites to display');
      return;
    }
    
    console.log('SatelliteGlobe: Adding satellites to globe', satellites.length);

    // Use viewer's clock start time for consistent orbital motion
    const startTime = viewer.clock.startTime || Cesium.JulianDate.now();
    const entityMap = satelliteEntityMapRef.current;

    satellites.forEach((satellite: Satellite) => {
      // Skip if already exists (non-destructive)
      if (entityMap.has(satellite.id)) {
        return;
      }

      const orbitAlt = satellite.orbitAlt || 700000; // Default 700km
      const inclination = (satellite.inclination || 98.5) * (Math.PI / 180); // Convert to radians
      const raan = (satellite.raan || 0) * (Math.PI / 180); // Convert to radians
      const color = satellite.color || "#3b82f6";

      // Calculate orbital period (simplified circular orbit)
      const earthRadius = 6378137; // meters
      const semiMajorAxis = earthRadius + orbitAlt;
      const mu = 3.986004418e14; // Standard gravitational parameter for Earth
      const orbitalPeriod = 2 * Math.PI * Math.sqrt(Math.pow(semiMajorAxis, 3) / mu); // seconds

      // Store initial phase offset for this satellite (based on RAAN)
      const initialPhase = raan;

      // Create position property using CallbackProperty for continuous motion
      // Simplified orbital motion: satellites move in circular orbits
      const positionProperty = new Cesium.CallbackProperty((time: any, result: any) => {
        try {
          const secondsSinceEpoch = Cesium.JulianDate.secondsDifference(time, startTime);
          const meanAnomaly = (2 * Math.PI * secondsSinceEpoch) / orbitalPeriod;
          
          // For circular orbit, true anomaly = mean anomaly
          const trueAnomaly = meanAnomaly + initialPhase;
          
          // Calculate position in orbital plane (circular orbit in XY plane)
          const radius = earthRadius + orbitAlt;
          const xOrbital = radius * Math.cos(trueAnomaly);
          const yOrbital = radius * Math.sin(trueAnomaly);
          const zOrbital = 0;
          
          // Apply orbital plane rotations
          // 1. Rotate by RAAN (right ascension of ascending node) around Z axis
          const cosRaan = Math.cos(raan);
          const sinRaan = Math.sin(raan);
          const x1 = xOrbital * cosRaan - yOrbital * sinRaan;
          const y1 = xOrbital * sinRaan + yOrbital * cosRaan;
          const z1 = zOrbital;
          
          // 2. Rotate by inclination around X axis (after RAAN rotation)
          const cosInc = Math.cos(inclination);
          const sinInc = Math.sin(inclination);
          const x = x1;
          const y = y1 * cosInc - z1 * sinInc;
          const z = y1 * sinInc + z1 * cosInc;
          
          // Convert ECEF (Earth-Centered, Earth-Fixed) to lat/lon/height
          const cartesian = new Cesium.Cartesian3(x, y, z);
          const cartographic = Cesium.Cartographic.fromCartesian(cartesian);
          
          // Safety check for valid coordinates
          if (isNaN(cartographic.longitude) || isNaN(cartographic.latitude) || isNaN(cartographic.height)) {
            console.error('Invalid satellite position for', satellite.name, { x, y, z, cartographic });
            // Fallback to a default position
            return Cesium.Cartesian3.fromDegrees(0, 0, orbitAlt, result);
          }
          
          return Cesium.Cartesian3.fromRadians(
            cartographic.longitude,
            cartographic.latitude,
            cartographic.height,
            result
          );
        } catch (error) {
          console.error('Error calculating satellite position for', satellite.name, error);
          // Fallback to a default position
          return Cesium.Cartesian3.fromDegrees(0, 0, orbitAlt, result);
        }
      }, false);

      // Create satellite entity with visible point
      const entity = viewer.entities.add({
        id: satellite.id,
        position: positionProperty,
        point: {
          pixelSize: 12, // Increased size for visibility
          color: Cesium.Color.fromCssColorString(color),
          outlineColor: Cesium.Color.WHITE,
          outlineWidth: 2,
          heightReference: Cesium.HeightReference.NONE,
          scaleByDistance: new Cesium.NearFarScalar(1.5e6, 2.0, 1.5e7, 0.8), // More visible
          translucencyByDistance: new Cesium.NearFarScalar(1.5e6, 1.0, 1.5e7, 0.5), // More visible
          disableDepthTestDistance: Number.POSITIVE_INFINITY,
          show: true, // Explicitly show
        },
        label: {
          text: satellite.name,
          font: "12px sans-serif",
          pixelOffset: new Cesium.Cartesian2(0, -25),
          fillColor: Cesium.Color.fromCssColorString(color),
          outlineColor: Cesium.Color.BLACK,
          outlineWidth: 2,
          showBackground: true,
          backgroundColor: Cesium.Color.BLACK.withAlpha(0.8),
          style: Cesium.LabelStyle.FILL_AND_OUTLINE,
          scaleByDistance: new Cesium.NearFarScalar(1.5e6, 1.0, 1.5e7, 0.5),
          show: true, // Explicitly show
        },
        show: true, // Explicitly show entity
        properties: {
          entityType: "satellite",
          satelliteId: satellite.id,
          satelliteName: satellite.name,
          satelliteType: satellite.type,
        },
      });

      // Add pulsing glow for satellites with tasks (will be updated when tasks load)
      const pulseEntity = viewer.entities.add({
        id: `pulse-${satellite.id}`,
        position: positionProperty,
        ellipse: {
          semiMajorAxis: 200_000,
          semiMinorAxis: 200_000,
          material: Cesium.Color.fromCssColorString(color).withAlpha(0.2),
          outline: true,
          outlineColor: Cesium.Color.fromCssColorString(color).withAlpha(0.6),
          outlineWidth: 2,
          height: 0,
        },
        show: false, // Hidden by default, shown when satellite has tasks
      });

      entityMap.set(satellite.id, { entity, pulseEntity });
      console.log('SatelliteGlobe: Added satellite entity', satellite.name, satellite.id);
    });

    console.log('SatelliteGlobe: Total satellites added:', entityMap.size);

    // Add AOI coverage circles (non-destructive)
    aois.forEach((aoi) => {
      const aoiId = `aoi-${aoi.id}`;
      if (viewer.entities.getById(aoiId)) return; // Already exists

      // Default radius for AOIs (50km)
      const radiusKm = 50;
      viewer.entities.add({
        id: aoiId,
        position: Cesium.Cartesian3.fromDegrees(aoi.lon, aoi.lat, 0),
        ellipse: {
          semiMajorAxis: radiusKm * 1000,
          semiMinorAxis: radiusKm * 1000,
          material: Cesium.Color.fromCssColorString("#22d3ee").withAlpha(0.1),
          outline: true,
          outlineColor: Cesium.Color.fromCssColorString("#22d3ee").withAlpha(0.4),
          outlineWidth: 1.5,
          height: 0,
        },
        properties: {
          entityType: "aoi",
          aoiId: aoi.id,
        },
      });
    });
  }, [satellites, aois, satellitesLoading]);

  // Non-destructive filtering: only toggle visibility
  useEffect(() => {
    const entityMap = satelliteEntityMapRef.current;
    
    satellites.forEach((satellite: Satellite) => {
      const entry = entityMap.get(satellite.id);
      if (entry) {
        const shouldShow = selectedTypes.includes(satellite.type);
        entry.entity.show = shouldShow;
        entry.pulseEntity.show = shouldShow && entry.entity.show; // Only show pulse if visible
      }
    });
  }, [satellites, selectedTypes]);

  // Fetch tasks for all satellites to show indicators
  const { data: allTasks = [] } = useQuery({
    queryKey: ["tasks", "all"],
    queryFn: () => getTasks(),
    staleTime: 30 * 1000, // 30 seconds
  });

  // Update pulse indicators for satellites with tasks
  useEffect(() => {
    try {
      const viewer: any = viewerRef.current;
      const Cesium: any = cesiumRef.current;
      if (!viewer || !Cesium || allTasks.length === 0) return;

      const entityMap = satelliteEntityMapRef.current;
      
      // Group tasks by satellite
      const tasksBySatellite = new Map<string, number>();
      allTasks.forEach((task: any) => {
        if (task.satelliteId) {
          tasksBySatellite.set(task.satelliteId, (tasksBySatellite.get(task.satelliteId) || 0) + 1);
        }
      });

      // Update pulse visibility for satellites with tasks
      satellites.forEach((satellite: Satellite) => {
        const entry = entityMap.get(satellite.id);
        if (entry) {
          const hasTasks = tasksBySatellite.has(satellite.id);
          const hasOpenTasks = allTasks.some((task: any) => 
            task.satelliteId === satellite.id && 
            (task.status === "OPEN" || task.status === "IN_PROGRESS")
          );
          
          // Show pulse if satellite has open tasks
          entry.pulseEntity.show = hasOpenTasks && entry.entity.show;
          
          // Animate pulse if visible
          if (entry.pulseEntity.show && !entry.pulseEntity._animating) {
            entry.pulseEntity._animating = true;
            let pulseTime = 0;
            const animatePulse = () => {
              if (!entry.pulseEntity.show || !viewerRef.current) {
                entry.pulseEntity._animating = false;
                return;
              }
              pulseTime += 0.02;
              const scale = 1 + Math.sin(pulseTime) * 0.3;
              const alpha = 0.2 + Math.sin(pulseTime) * 0.2;
              const color = satellite.color || "#3b82f6";
              if (entry.pulseEntity.ellipse) {
                entry.pulseEntity.ellipse.semiMajorAxis = 200_000 * scale;
                entry.pulseEntity.ellipse.semiMinorAxis = 200_000 * scale;
                entry.pulseEntity.ellipse.material = Cesium.Color.fromCssColorString(color).withAlpha(alpha);
              }
              requestAnimationFrame(animatePulse);
            };
            animatePulse();
          }
        }
      });
    } catch (error) {
      console.error('Error updating pulse indicators:', error);
    }
  }, [allTasks, satellites]);

  // Highlight selected satellite
  useEffect(() => {
    const viewer: any = viewerRef.current;
    const Cesium: any = cesiumRef.current;
    if (!viewer || !Cesium) return;

    const entityMap = satelliteEntityMapRef.current;

    // Remove previous selection highlight
    const existingHighlight = viewer.entities.getById("selected-satellite");
    if (existingHighlight) {
      viewer.entities.remove(existingHighlight);
    }

    // Add highlight for selected satellite
    if (selectedSatelliteId) {
      const entry = entityMap.get(selectedSatelliteId);
      if (entry) {
        const satellite = satellites.find((s: Satellite) => s.id === selectedSatelliteId);
        if (satellite) {
          const color = satellite.color || "#3b82f6";
          viewer.entities.add({
            id: "selected-satellite",
            position: entry.entity.position,
            ellipse: {
              semiMajorAxis: 500_000,
              semiMinorAxis: 500_000,
              material: Cesium.Color.fromCssColorString(color).withAlpha(0.2),
              outline: true,
              outlineColor: Cesium.Color.fromCssColorString(color).withAlpha(0.8),
              outlineWidth: 3,
              height: 0,
            },
          });
        }
      }
    }
  }, [selectedSatelliteId, satellites]);

  return (
    <div 
      ref={containerRef} 
      className="w-full h-full relative" 
      style={{ 
        minHeight: '400px',
        width: '100%',
        height: '100%',
        position: 'relative'
      }}
    >
      {isLoading && (
        <div className="absolute inset-0 flex items-center justify-center bg-slate-950 text-slate-400 z-10 pointer-events-none">
          Loading globe...
        </div>
      )}
      {!isLoading && satellitesLoading && (
        <div className="absolute top-2 left-2 bg-slate-900/90 text-slate-300 text-xs px-2 py-1 rounded z-10">
          Loading satellites...
        </div>
      )}
      {!isLoading && !satellitesLoading && satellites.length === 0 && (
        <div className="absolute top-2 left-2 bg-slate-900/90 text-slate-300 text-xs px-2 py-1 rounded z-10">
          No satellites found
        </div>
      )}
      {!isLoading && !satellitesLoading && satellites.length > 0 && (
        <div className="absolute top-2 left-2 bg-slate-900/90 text-slate-300 text-xs px-2 py-1 rounded z-10">
          {satellites.length} satellite{satellites.length !== 1 ? 's' : ''} loaded
        </div>
      )}
      {satellitesError && (
        <div className="absolute top-2 left-2 bg-red-900/90 text-red-300 text-xs px-2 py-1 rounded z-10">
          Error loading satellites: {satellitesError instanceof Error ? satellitesError.message : 'Unknown error'}
        </div>
      )}
      {/* Cesium viewer will be rendered here */}
    </div>
  );
}


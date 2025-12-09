// Enhanced Globe Panel with Military/Intelligence Features

"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import type { Alert } from "@/lib/types/alerts"; 
import type { AOI } from "@/lib/types/aois";
import { Button } from "@/components/ui/button";
import { 
  Layers, 
  ZoomIn, 
  ZoomOut, 
  Maximize2, 
  Grid3x3, 
  MapPin,
} from "lucide-react";
import { cn } from "@/lib/utils";

export type GlobePanelProps = {
  alerts: Alert[];
  aois: AOI[];
  selectedAlertId?: string;
  onSelectAlert: (id: string) => void;
};

export function GlobePanel({
  alerts,
  aois,
  selectedAlertId,
  onSelectAlert,
}: GlobePanelProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const viewerRef = useRef<any | null>(null);
  const cesiumRef = useRef<any | null>(null);
  const [showGrid, setShowGrid] = useState(false);
  const [showAOIs, setShowAOIs] = useState(true);
  const [showLabels, setShowLabels] = useState(true);
  const [hoveredAlert, setHoveredAlert] = useState<string | null>(null);
  const [mousePosition, setMousePosition] = useState<{ x: number; y: number } | null>(null);
  const [coordinates, setCoordinates] = useState<{ lat: number; lon: number } | null>(null);
  const animationFrameRef = useRef<number | null>(null);

  // Get category icon
  const getCategoryIcon = (category: string) => {
    switch (category.toLowerCase()) {
      case 'ship': return '🚢';
      case 'vehicles': return '🚗';
      case 'construction': return '🏗️';
      case 'thermal': return '🔥';
      default: return '📍';
    }
  };

  // Get severity color
  const getSeverityColor = (severity: string) => {
    const s = String(severity).toLowerCase();
    if (s === 'critical') return "#ef4444";
    if (s === 'high') return "#f59e0b";
    if (s === 'medium') return "#eab308";
    return "#38bdf8";
  };

  // Initialize Cesium
  useEffect(() => {
    if (!containerRef.current || viewerRef.current) return;

    let destroyed = false;

    (async () => {
      const Cesium: any = await import("cesium");
      if (destroyed || !containerRef.current) return;

      cesiumRef.current = Cesium;
      Cesium.buildModuleUrl.setBaseUrl('/Cesium/');
      Cesium.Ion.defaultAccessToken = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJqdGkiOiJhM2RlMjE2Yi1hZjk4LTQ1NmYtYjY5Mi0xNzI2ZjA2NDlkODYiLCJpZCI6MzY0OTM1LCJpYXQiOjE3NjQzNzM2NzB9.CN0t0PFKAEbyNQEC66dlsiyGlEBvXxJvCI5EcrZpzHY';
      
      const viewer = new Cesium.Viewer(containerRef.current, {
        animation: false,
        timeline: false,
        geocoder: false,
        homeButton: false,
        sceneModePicker: false,
        navigationHelpButton: false,
        baseLayerPicker: false,
        fullscreenButton: false,
        vrButton: false,
        infoBox: false,
        selectionIndicator: false,
        terrainProvider: await Cesium.createWorldTerrainAsync(),
      });

      // Enhanced styling for military/intelligence look
      viewer.scene.globe.enableLighting = true;
      viewer.scene.globe.dynamicAtmosphereLighting = true;
      viewer.scene.globe.baseColor = Cesium.Color.BLACK;
      viewer.scene.globe.showWaterEffect = true;
      viewer.scene.globe.showGroundAtmosphere = true;
      viewer.scene.skyAtmosphere.show = true;
      viewer.scene.skyBox.show = true;
      viewer.scene.backgroundColor = Cesium.Color.BLACK;
      viewer.scene.globe.dynamicAtmosphereLightingFromSun = true;

      // Dark theme imagery - use default or simple provider
      viewer.imageryLayers.removeAll();
      try {
        // Try to use Ion imagery if available and properly initialized
        if (Cesium.IonImageryProvider && Cesium.Ion.defaultAccessToken) {
          const imageryProvider = new Cesium.IonImageryProvider({ assetId: 2 });
          // Check if provider is properly initialized before adding
          if (imageryProvider && imageryProvider.ready) {
            viewer.imageryLayers.addImageryProvider(imageryProvider);
          } else {
            // Wait for provider to be ready
            imageryProvider.readyPromise.then(() => {
              if (!destroyed && viewerRef.current) {
                viewer.imageryLayers.addImageryProvider(imageryProvider);
              }
            }).catch(() => {
              // Silently fail - use default imagery
            });
          }
        } else {
          // Fallback to default imagery
          console.warn('IonImageryProvider not available, using default imagery');
        }
      } catch (error) {
        console.warn('Failed to load Ion imagery, using default:', error);
        // Fallback to default imagery - viewer already has default
      }

      // Click handler
      const clickHandler = new Cesium.ScreenSpaceEventHandler(viewer.scene.canvas);
      clickHandler.setInputAction((movement: any) => {
        const picked = viewer.scene.pick(movement.position);
        if (Cesium.defined(picked) && picked.id) {
          const isAlert = picked.id.properties?.isAlert?.getValue?.() ?? false;
          const alertId = picked.id.properties?.alertId?.getValue?.() ?? picked.id.id ?? null;
          if (isAlert && alertId) {
            onSelectAlert(alertId);
          }
        }
      }, Cesium.ScreenSpaceEventType.LEFT_CLICK);

      // Hover handler for tooltips
      const hoverHandler = new Cesium.ScreenSpaceEventHandler(viewer.scene.canvas);
      hoverHandler.setInputAction((movement: any) => {
        setMousePosition({ x: movement.endPosition.x, y: movement.endPosition.y });
        const picked = viewer.scene.pick(movement.endPosition);
        if (Cesium.defined(picked) && picked.id) {
          const isAlert = picked.id.properties?.isAlert?.getValue?.() ?? false;
          const alertId = picked.id.properties?.alertId?.getValue?.() ?? picked.id.id ?? null;
          setHoveredAlert(isAlert && alertId ? alertId : null);
          
          // Get coordinates
          const cartesian = viewer.camera.pickEllipsoid(movement.endPosition, viewer.scene.globe.ellipsoid);
          if (cartesian) {
            const cartographic = Cesium.Cartographic.fromCartesian(cartesian);
            setCoordinates({
              lat: Cesium.Math.toDegrees(cartographic.latitude),
              lon: Cesium.Math.toDegrees(cartographic.longitude),
            });
          }
        } else {
          setHoveredAlert(null);
          const cartesian = viewer.camera.pickEllipsoid(movement.endPosition, viewer.scene.globe.ellipsoid);
          if (cartesian) {
            const cartographic = Cesium.Cartographic.fromCartesian(cartesian);
            setCoordinates({
              lat: Cesium.Math.toDegrees(cartographic.latitude),
              lon: Cesium.Math.toDegrees(cartographic.longitude),
            });
          }
        }
      }, Cesium.ScreenSpaceEventType.MOUSE_MOVE);

      (viewer as any)._valkyrionClickHandler = clickHandler;
      (viewer as any)._valkyrionHoverHandler = hoverHandler;
      viewerRef.current = viewer;

      // Set initial camera position
      viewer.camera.setView({
        destination: Cesium.Cartesian3.fromDegrees(30.0, 45.0, 15_000_000),
        orientation: {
          heading: Cesium.Math.toRadians(0),
          pitch: Cesium.Math.toRadians(-0.5),
          roll: 0.0,
        },
      });
    })();

    return () => {
      destroyed = true;
      if (viewerRef.current && cesiumRef.current) {
        const viewer: any = viewerRef.current;
        const clickHandler: any = (viewer as any)._valkyrionClickHandler;
        const hoverHandler: any = (viewer as any)._valkyrionHoverHandler;
        if (clickHandler) clickHandler.destroy();
        if (hoverHandler) hoverHandler.destroy();
        viewer.destroy();
      }
      viewerRef.current = null;
      cesiumRef.current = null;
    };
  }, [onSelectAlert]);

  // Render entities
  useEffect(() => {
    const viewer: any = viewerRef.current;
    const Cesium: any = cesiumRef.current;
    if (!viewer || !Cesium) return;

    viewer.entities.removeAll();

    // Add grid overlay if enabled
    if (showGrid) {
      // Add coordinate grid lines
      for (let lat = -90; lat <= 90; lat += 10) {
        viewer.entities.add({
          polyline: {
            positions: Cesium.Cartesian3.fromDegreesArray(
              Array.from({ length: 360 }, (_, i) => [i - 180, lat])
            ),
            width: 1,
            material: Cesium.Color.fromCssColorString("#3b82f6").withAlpha(0.2),
            clampToGround: true,
          },
        });
      }
      for (let lon = -180; lon <= 180; lon += 10) {
        viewer.entities.add({
          polyline: {
            positions: Cesium.Cartesian3.fromDegreesArray(
              Array.from({ length: 180 }, (_, i) => [lon, i - 90])
            ),
            width: 1,
            material: Cesium.Color.fromCssColorString("#3b82f6").withAlpha(0.2),
            clampToGround: true,
          },
        });
      }
    }

    // AOI coverage areas
    if (showAOIs) {
      aois.forEach((aoi) => {
        if (!Number.isFinite(aoi.lat) || !Number.isFinite(aoi.lon)) return;

        // AOI center marker
        viewer.entities.add({
          id: `aoi-center-${aoi.id}`,
          position: Cesium.Cartesian3.fromDegrees(aoi.lon, aoi.lat),
          point: {
            pixelSize: 10,
            color: Cesium.Color.fromCssColorString("#22d3ee"),
            outlineColor: Cesium.Color.fromCssColorString("#0f172a"),
            outlineWidth: 2,
            heightReference: Cesium.HeightReference.CLAMP_TO_GROUND,
          },
          label: showLabels ? {
            text: aoi.name,
            font: "11px sans-serif",
            pixelOffset: new Cesium.Cartesian2(0, -18),
            fillColor: Cesium.Color.fromCssColorString("#22d3ee"),
            outlineColor: Cesium.Color.fromCssColorString("#0f172a"),
            outlineWidth: 2,
            showBackground: true,
            backgroundColor: Cesium.Color.fromCssColorString("#0f172a").withAlpha(0.8),
            style: Cesium.LabelStyle.FILL_AND_OUTLINE,
          } : undefined,
          properties: {
            entityType: "aoi",
            aoiId: aoi.id,
          },
        });

        // AOI coverage circle (50km radius)
        viewer.entities.add({
          id: `aoi-coverage-${aoi.id}`,
          position: Cesium.Cartesian3.fromDegrees(aoi.lon, aoi.lat),
          ellipse: {
            semiMajorAxis: 50_000,
            semiMinorAxis: 50_000,
            material: Cesium.Color.fromCssColorString("#22d3ee").withAlpha(0.1),
            outline: true,
            outlineColor: Cesium.Color.fromCssColorString("#22d3ee").withAlpha(0.4),
            outlineWidth: 1.5,
            height: 0,
          },
          properties: {
            entityType: "aoi-coverage",
            aoiId: aoi.id,
          },
        });
      });

      // AOI connection arcs
      const arcCache = new Set<string>();
      aois.forEach((aoi) => {
        (aoi.linksTo ?? []).forEach((targetId) => {
          const target = aois.find((a) => a.id === targetId);
          if (!target || !Number.isFinite(target.lat) || !Number.isFinite(target.lon)) return;
          const arcKey = [aoi.id, target.id].sort().join("-");
          if (arcCache.has(arcKey)) return;
          arcCache.add(arcKey);

          viewer.entities.add({
            polyline: {
              positions: Cesium.Cartesian3.fromDegreesArray([
                aoi.lon, aoi.lat,
                target.lon, target.lat,
              ]),
              width: 2,
              arcType: Cesium.ArcType.GEODESIC,
              material: new Cesium.PolylineGlowMaterialProperty({
                glowPower: 0.3,
                color: Cesium.Color.fromCssColorString("#22d3ee").withAlpha(0.5),
              }),
              clampToGround: false,
            },
          });
        });
      });
    }

    // Alert markers with enhanced visualization
    alerts.forEach((alert) => {
      if (alert.lat == null || alert.lon == null || !Number.isFinite(alert.lat) || !Number.isFinite(alert.lon)) return;

      const isSelected = selectedAlertId === alert.id;
      const isHovered = hoveredAlert === alert.id;
      const severity = String(alert.severity).toLowerCase();
      const alertColor = getSeverityColor(alert.severity);
      const categoryIcon = getCategoryIcon(alert.category);

      // Main alert point with pulsing animation for critical
      const pointSize = isSelected ? 18 : isHovered ? 16 : severity === 'critical' ? 14 : 12;
      
      viewer.entities.add({
        id: alert.id,
        position: Cesium.Cartesian3.fromDegrees(alert.lon, alert.lat),
        point: {
          pixelSize: pointSize,
          color: Cesium.Color.fromCssColorString(alertColor),
          outlineColor: Cesium.Color.fromCssColorString("#0f172a"),
          outlineWidth: 2,
          heightReference: Cesium.HeightReference.CLAMP_TO_GROUND,
          scaleByDistance: new Cesium.NearFarScalar(1.5e6, 1.0, 1.5e7, 0.5),
          translucencyByDistance: new Cesium.NearFarScalar(1.5e6, 1.0, 1.5e7, 0.0),
        },
        label: showLabels ? {
          text: `${categoryIcon} ${alert.title}`,
          font: "12px sans-serif",
          pixelOffset: new Cesium.Cartesian2(0, -25),
          fillColor: Cesium.Color.fromCssColorString("#e2e8f0"),
          outlineColor: Cesium.Color.fromCssColorString("#0f172a"),
          outlineWidth: 2,
          showBackground: true,
          backgroundColor: Cesium.Color.fromCssColorString("#0f172a").withAlpha(0.85),
          style: Cesium.LabelStyle.FILL_AND_OUTLINE,
          scaleByDistance: new Cesium.NearFarScalar(1.5e6, 1.0, 1.5e7, 0.3),
        } : undefined,
        properties: {
          isAlert: true,
          alertId: alert.id,
          title: alert.title,
          severity: alert.severity,
          category: alert.category,
          description: alert.description,
          aoiName: alert.aoiName,
        },
      });

      // Pulsing radar circle for critical/high alerts
      if (severity === 'critical' || severity === 'high') {
        const pulseEntity = viewer.entities.add({
          id: `pulse-${alert.id}`,
          position: Cesium.Cartesian3.fromDegrees(alert.lon, alert.lat),
          ellipse: {
            semiMajorAxis: 100_000,
            semiMinorAxis: 100_000,
            material: Cesium.Color.fromCssColorString(alertColor).withAlpha(0.3),
            outline: true,
            outlineColor: Cesium.Color.fromCssColorString(alertColor).withAlpha(0.7),
            outlineWidth: 2,
            height: 0,
          },
        });

        // Animate pulse
        if (animationFrameRef.current === null) {
          let time = 0;
          const animate = () => {
            if (!viewerRef.current || !cesiumRef.current) return;
            time += 0.02;
            const scale = 1 + Math.sin(time) * 0.3;
            const alpha = 0.3 + Math.sin(time) * 0.2;
            if (pulseEntity.ellipse) {
              pulseEntity.ellipse.semiMajorAxis = 100_000 * scale;
              pulseEntity.ellipse.semiMinorAxis = 100_000 * scale;
              pulseEntity.ellipse.material = Cesium.Color.fromCssColorString(alertColor).withAlpha(alpha);
            }
            animationFrameRef.current = requestAnimationFrame(animate);
          };
          animate();
        }
      }

      // Selection highlight
      if (isSelected) {
        viewer.entities.add({
          id: `selected-${alert.id}`,
          position: Cesium.Cartesian3.fromDegrees(alert.lon, alert.lat),
          ellipse: {
            semiMajorAxis: 200_000,
            semiMinorAxis: 200_000,
            material: Cesium.Color.fromCssColorString("#38bdf8").withAlpha(0.2),
            outline: true,
            outlineColor: Cesium.Color.fromCssColorString("#38bdf8").withAlpha(0.8),
            outlineWidth: 2,
            height: 0,
          },
        });
      }
    });

    // Auto-zoom to alerts if any exist
    if (alerts.length > 0) {
      if (selectedAlertId) {
        const selectedAlert = alerts.find(a => a.id === selectedAlertId);
        if (selectedAlert) {
          viewer.camera.flyTo({
            destination: Cesium.Cartesian3.fromDegrees(
              selectedAlert.lon,
              selectedAlert.lat,
              500_000
            ),
            duration: 1.5,
          });
        }
      } else {
        // Fit to all alerts
        const positions = alerts
          .filter(a => Number.isFinite(a.lat) && Number.isFinite(a.lon))
          .map(a => Cesium.Cartesian3.fromDegrees(a.lon, a.lat));
        if (positions.length > 0) {
          viewer.zoomTo(viewer.entities);
        }
      }
    }

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
        animationFrameRef.current = null;
      }
    };
  }, [alerts, aois, selectedAlertId, showGrid, showAOIs, showLabels, hoveredAlert]);

  // Camera controls
  const zoomIn = useCallback(() => {
    const viewer: any = viewerRef.current;
    if (viewer) {
      viewer.camera.zoomIn(viewer.camera.positionCartographic.height * 0.5);
    }
  }, []);

  const zoomOut = useCallback(() => {
    const viewer: any = viewerRef.current;
    if (viewer) {
      viewer.camera.zoomOut(viewer.camera.positionCartographic.height * 0.5);
    }
  }, []);

  const fitToBounds = useCallback(() => {
    const viewer: any = viewerRef.current;
    const Cesium: any = cesiumRef.current;
    if (viewer && Cesium && alerts.length > 0) {
      const positions = alerts
        .filter(a => Number.isFinite(a.lat) && Number.isFinite(a.lon))
        .map(a => Cesium.Cartesian3.fromDegrees(a.lon, a.lat));
      if (positions.length > 0) {
        viewer.zoomTo(viewer.entities);
      }
    }
  }, [alerts]);

  const hoveredAlertData = alerts.find(a => a.id === hoveredAlert);

  return (
    <div className="relative h-full w-full">
      <div
        ref={containerRef}
        className="h-full w-full rounded-xl border border-slate-700/60 bg-slate-950/80"
      />
      
      {/* Control Panel */}
      <div className="absolute top-2 right-2 flex flex-col gap-2 z-10">
        <div className="valk-panel p-1.5 flex flex-col gap-1">
          <Button
            variant="ghost"
            size="sm"
            onClick={zoomIn}
            className="h-8 w-8 p-0"
            title="Zoom In"
          >
            <ZoomIn className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={zoomOut}
            className="h-8 w-8 p-0"
            title="Zoom Out"
          >
            <ZoomOut className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={fitToBounds}
            className="h-8 w-8 p-0"
            title="Fit to Alerts"
          >
            <Maximize2 className="h-4 w-4" />
          </Button>
        </div>
        
        <div className="valk-panel p-1.5 flex flex-col gap-1">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setShowGrid(!showGrid)}
            className={cn("h-8 w-8 p-0", showGrid && "bg-valk-cyan-soft/20")}
            title="Toggle Grid"
          >
            <Grid3x3 className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setShowAOIs(!showAOIs)}
            className={cn("h-8 w-8 p-0", showAOIs && "bg-valk-cyan-soft/20")}
            title="Toggle AOIs"
          >
            <MapPin className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setShowLabels(!showLabels)}
            className={cn("h-8 w-8 p-0", showLabels && "bg-valk-cyan-soft/20")}
            title="Toggle Labels"
          >
            <Layers className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Hover Tooltip */}
      {hoveredAlertData && mousePosition && (
        <div
          className="absolute z-20 valk-panel p-2 max-w-xs"
          style={{
            left: `${mousePosition.x + 15}px`,
            top: `${mousePosition.y + 15}px`,
          }}
        >
          <div className="flex items-center gap-2 mb-1">
            <span className="text-lg">{getCategoryIcon(hoveredAlertData.category)}</span>
            <p className="text-xs font-semibold text-slate-100">{hoveredAlertData.title}</p>
          </div>
          <p className="text-[10px] text-slate-400 mb-1">{hoveredAlertData.aoiName}</p>
          <div className="flex items-center gap-2 text-[10px]">
            <span className={cn(
              "px-1.5 py-0.5 rounded uppercase",
              hoveredAlertData.severity === "critical" && "bg-red-500/20 text-red-400",
              hoveredAlertData.severity === "high" && "bg-orange-500/20 text-orange-400",
              hoveredAlertData.severity === "medium" && "bg-yellow-500/20 text-yellow-400",
              hoveredAlertData.severity === "low" && "bg-blue-500/20 text-blue-400",
            )}>
              {hoveredAlertData.severity}
            </span>
            <span className="text-slate-500">{hoveredAlertData.category}</span>
          </div>
        </div>
      )}

      {/* Coordinate Display */}
      {coordinates && mousePosition && !hoveredAlertData && (
        <div
          className="absolute z-20 valk-panel p-1.5 font-mono text-[10px]"
          style={{
            left: `${mousePosition.x + 15}px`,
            top: `${mousePosition.y + 15}px`,
          }}
        >
          <div className="text-slate-300">
            {coordinates.lat.toFixed(4)}°, {coordinates.lon.toFixed(4)}°
          </div>
        </div>
      )}

      {/* Legend */}
      <div className="absolute bottom-2 left-2 valk-panel p-2 z-10">
        <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400 mb-2">LEGEND</p>
        <div className="space-y-1.5 text-[10px]">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-red-500 border border-slate-800" />
            <span className="text-slate-300">Critical</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-orange-500 border border-slate-800" />
            <span className="text-slate-300">High</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-yellow-500 border border-slate-800" />
            <span className="text-slate-300">Medium</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-cyan-500 border border-slate-800" />
            <span className="text-slate-300">Low</span>
          </div>
          {showAOIs && (
            <div className="flex items-center gap-2 mt-2 pt-2 border-t border-slate-800">
              <div className="w-3 h-3 rounded-full bg-cyan-400 border border-slate-800" />
              <span className="text-slate-300">AOI</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

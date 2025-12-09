"use client";

import { useEffect, useRef, useState } from "react";
import type { SensorObject, AOICoverage } from "@/lib/mock-data/sensors";

type Props = {
  sensors: SensorObject[];
  aois: AOICoverage[];
  selectedAoiId?: string;
  onSelectAoi?: (id: string) => void;
  onSelectSensor?: (id: string) => void;
  currentTime?: Date;
};

export function SensorGlobe({
  sensors,
  aois,
  selectedAoiId: _selectedAoiId,
  onSelectAoi,
  onSelectSensor,
  currentTime = new Date(),
}: Props) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const viewerRef = useRef<any | null>(null);
  const cesiumRef = useRef<any | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!containerRef.current || viewerRef.current) return;

    let destroyed = false;

    (async () => {
      const Cesium: any = await import("cesium");
      if (destroyed || !containerRef.current) return;

      cesiumRef.current = Cesium;
      Cesium.buildModuleUrl.setBaseUrl("/Cesium/");
      
      // ✅ Set Cesium Ion access token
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
        infoBox: false,
        selectionIndicator: false,
        
        // 🌍 Use Cesium World Terrain for better quality
        terrainProvider: await Cesium.createWorldTerrainAsync(),
      });

      // Use Cesium Ion imagery with error handling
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
              console.warn('Failed to load Ion imagery, using default');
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

      // Dark theme styling
      viewer.scene.globe.enableLighting = true;
      viewer.scene.globe.baseColor = Cesium.Color.BLACK;
      viewer.scene.globe.dynamicAtmosphereLighting = true;
      viewer.scene.skyAtmosphere.show = true;
      viewer.scene.skyBox.show = true;
      viewer.scene.backgroundColor = Cesium.Color.BLACK;

      // Add sensors as points first (we'll center the camera after)
      const sensorEntities: any[] = [];
      const sensorPositions: Cesium.Cartesian3[] = [];
      
      sensors.forEach((sensor) => {
        // Calculate position based on altitude and some lat/lon distribution
        const lat = (Math.random() - 0.5) * 180;
        const lon = (Math.random() - 0.5) * 360;
        const height = sensor.altitudeKm * 1000; // Convert to meters

        const position = Cesium.Cartesian3.fromDegrees(lon, lat, height);
        sensorPositions.push(position);

        const entity = viewer.entities.add({
          id: sensor.id,
          position,
          point: {
            pixelSize: 8, // Increased base size
            color: Cesium.Color.fromCssColorString(sensor.color),
            outlineColor: Cesium.Color.WHITE,
            outlineWidth: 2,
            heightReference: Cesium.HeightReference.NONE,
            // Scale by distance so points remain visible at all zoom levels
            scaleByDistance: new Cesium.NearFarScalar(
              1.5e6, 1.5,    // At 1.5M meters, scale is 1.5x
              1.5e7, 0.5     // At 15M meters, scale is 0.5x
            ),
            // Fade out at extreme distances instead of disappearing
            translucencyByDistance: new Cesium.NearFarScalar(
              1.5e6, 1.0,    // At 1.5M meters, fully opaque
              1.5e7, 0.3     // At 15M meters, 30% opacity
            ),
            // Disable distance display condition to always show
            disableDepthTestDistance: Number.POSITIVE_INFINITY,
          },
          properties: {
            sensorId: sensor.id,
            isSensor: true,
          },
        });

        sensorEntities.push(entity);
      });

      // Add AOI coverage circles
      const aoiEntities: any[] = [];
      const aoiPositions: Cesium.Cartesian3[] = [];
      
      aois.forEach((aoi) => {
        const radius = aoi.radiusKm * 1000; // Convert to meters
        const position = Cesium.Cartesian3.fromDegrees(aoi.lon, aoi.lat, 0);
        aoiPositions.push(position);

        const entity = viewer.entities.add({
          id: aoi.id,
          position: position,
          ellipse: {
            semiMajorAxis: radius,
            semiMinorAxis: radius,
            material: Cesium.Color.fromCssColorString("#3b82f6").withAlpha(0.2),
            outline: true,
            outlineColor: Cesium.Color.fromCssColorString("#3b82f6").withAlpha(0.6),
            outlineWidth: 2,
            height: 0,
          },
          properties: {
            aoiId: aoi.id,
            isAOI: true,
          },
        });

        aoiEntities.push(entity);
      });

      // Center camera on all entities (sensors + AOIs)
      const allPositions = [...sensorPositions, ...aoiPositions];
      if (allPositions.length > 0) {
        // Calculate bounding sphere that contains all positions
        const boundingSphere = Cesium.BoundingSphere.fromPoints(allPositions);
        
        // Set camera to view all entities with some padding
        viewer.camera.viewBoundingSphere(boundingSphere, new Cesium.HeadingPitchRange(
          Cesium.Math.toRadians(0),  // heading
          Cesium.Math.toRadians(-0.5), // pitch
          boundingSphere.radius * 2.5 // distance (2.5x radius for padding)
        ));
      } else {
        // Fallback to default view if no entities
        viewer.camera.setView({
          destination: Cesium.Cartesian3.fromDegrees(30.0, 45.0, 20000000),
          orientation: {
            heading: Cesium.Math.toRadians(0),
            pitch: Cesium.Math.toRadians(-0.5),
            roll: 0.0,
          },
        });
      }

      // Click handler
      const handler = new Cesium.ScreenSpaceEventHandler(viewer.scene.canvas);
      handler.setInputAction((movement: any) => {
        const picked = viewer.scene.pick(movement.position);
        if (Cesium.defined(picked) && picked.id) {
          const isSensor = picked.id.properties?.isSensor?.getValue?.() ?? false;
          const isAOI = picked.id.properties?.isAOI?.getValue?.() ?? false;
          const sensorId = picked.id.properties?.sensorId?.getValue?.() ?? picked.id.id;
          const aoiId = picked.id.properties?.aoIId?.getValue?.() ?? picked.id.id;

          if (isSensor && sensorId && onSelectSensor) {
            onSelectSensor(sensorId);
          } else if (isAOI && aoiId && onSelectAoi) {
            onSelectAoi(aoiId);
          }
        }
      }, Cesium.ScreenSpaceEventType.LEFT_CLICK);

      (viewer as any)._valkyrionHandler = handler;
      viewerRef.current = viewer;
      setIsLoading(false);

      // Animate satellites (simple orbital motion)
      // Store initial cartographic positions for animation
      const sensorInitialPositions: (Cesium.Cartographic | null)[] = sensorEntities.map((entity) => {
        const position = entity.position?.getValue(currentTime);
        if (position) {
          return Cesium.Cartographic.fromCartesian(position);
        }
        return null;
      });

      let animationTime = 0;
      const animate = () => {
        if (destroyed || !viewerRef.current) return;

        animationTime += 0.01; // Increment time for animation

        // Move sensors in longitude based on time
        sensorEntities.forEach((entity, index) => {
          const sensor = sensors[index];
          const initialPos = sensorInitialPositions[index];
          
          if (sensor && initialPos) {
            // Simple orbital motion - update longitude based on orbit type
            const speed = sensor.orbit === "LEO" ? 0.0001 : sensor.orbit === "MEO" ? 0.00005 : 0.00001;
            
            // Calculate new longitude (wrap around at ±180)
            let newLongitude = initialPos.longitude + (speed * animationTime);
            if (newLongitude > Math.PI) newLongitude -= 2 * Math.PI;
            if (newLongitude < -Math.PI) newLongitude += 2 * Math.PI;
            
            // Update entity position using CallbackProperty for smooth animation
            entity.position = Cesium.Cartesian3.fromRadians(
              newLongitude,
              initialPos.latitude,
              initialPos.height
            );
          }
        });

        requestAnimationFrame(animate);
      };
      animate();
    })();

    return () => {
      destroyed = true;
      if (viewerRef.current && cesiumRef.current) {
        const viewer: any = viewerRef.current;
        const handler: any = (viewer as any)._valkyrionHandler;
        if (handler) handler.destroy();
        viewer.destroy();
      }
      viewerRef.current = null;
      cesiumRef.current = null;
    };
  }, [sensors, aois, currentTime, onSelectAoi, onSelectSensor]);

  return (
    <div ref={containerRef} className="w-full h-full relative">
      {isLoading && (
        <div className="absolute inset-0 flex items-center justify-center bg-slate-950 text-slate-400 z-10">
          Loading globe...
        </div>
      )}
    </div>
  );
}


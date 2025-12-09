"use client";

import { Entity } from "@/lib/types/entities";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { MapPin, Layers, ZoomIn, ZoomOut, Maximize2, Download } from "lucide-react";

interface EntityMapViewProps {
  entity: Entity;
}

export function EntityMapView({ entity: _entity }: EntityMapViewProps) {
  // This is a placeholder for Mapbox GL integration
  // In production, you would use: import mapboxgl from 'mapbox-gl'
  
  return (
    <div className="flex h-full flex-col">
      {/* Map Controls */}
      <div className="flex items-center justify-between border-b border-border bg-card/20 px-4 py-2">
        <div className="flex items-center gap-2">
          <Badge variant="secondary" className="text-xs">
            <MapPin className="mr-1 h-3 w-3" />
            12 locations
          </Badge>
        </div>

        <div className="flex items-center gap-1">
          <Button variant="ghost" size="icon" className="h-8 w-8">
            <Layers className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="icon" className="h-8 w-8">
            <ZoomIn className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="icon" className="h-8 w-8">
            <ZoomOut className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="icon" className="h-8 w-8">
            <Maximize2 className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="icon" className="h-8 w-8">
            <Download className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Map Container */}
      <div className="flex-1 relative bg-card/20">
        <div className="absolute inset-0 flex items-center justify-center">
          <Card className="max-w-md">
            <CardContent className="p-6 text-center">
              <MapPin className="mx-auto h-12 w-12 mb-4 text-muted-foreground opacity-50" />
              <h3 className="text-lg font-semibold mb-2">Map View</h3>
              <p className="text-sm text-muted-foreground mb-4">
                Mapbox GL integration ready. Add your Mapbox access token to display:
              </p>
              <ul className="text-left text-xs text-muted-foreground space-y-1">
                <li>• Entity location markers</li>
                <li>• Movement paths and travel history</li>
                <li>• Geofence zones</li>
                <li>• Heatmaps for activity clusters</li>
                <li>• Real-time position updates</li>
              </ul>
              <div className="mt-4 p-3 bg-muted/30 rounded text-2xs font-mono text-left">
                {`// Install: npm install mapbox-gl
// Set: NEXT_PUBLIC_MAPBOX_TOKEN`}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
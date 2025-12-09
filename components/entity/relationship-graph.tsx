"use client";

import { useEffect, useRef, useState } from "react";
import { Entity } from "@/lib/types/entities";
import { useEntityRelationships } from "@/hooks/use-entity-relationships";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Skeleton } from "@/components/ui/skeleton";
import {
  ZoomIn,
  ZoomOut,
  Maximize2,
  RefreshCw,
  Download,
  Users,
  Building,
  MapPin,
  Calendar,
  Package,
} from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface RelationshipGraphProps {
  entity: Entity;
}

// Mock graph data structure
interface GraphNode {
  id: string;
  label: string;
  type: Entity["type"];
  confidence: number;
}

interface GraphEdge {
  source: string;
  target: string;
  label: string;
  strength: number;
}

const entityTypeColors = {
  person: "#60A5FA",
  organization: "#C084FC",
  location: "#34D399",
  event: "#FBBF24",
  asset: "#FB923C",
};

const entityIcons = {
  person: Users,
  organization: Building,
  location: MapPin,
  event: Calendar,
  asset: Package,
};

export function RelationshipGraph({ entity }: RelationshipGraphProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [selectedNode] = useState<GraphNode | null>(null);
  const [zoom, setZoom] = useState(1);
  const [filterType, setFilterType] = useState<string>("all");
  
  const { isLoading } = useEntityRelationships(entity.id);

  // Simple force-directed graph simulation
  useEffect(() => {
    if (!canvasRef.current || isLoading) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Set canvas size
    canvas.width = canvas.offsetWidth;
    canvas.height = canvas.offsetHeight;

    // Mock nodes and edges
    const nodes: GraphNode[] = [
      { id: entity.id, label: entity.name, type: entity.type, confidence: entity.confidence },
      { id: "node-1", label: "Jane Doe", type: "person", confidence: 85 },
      { id: "node-2", label: "Acme Corp", type: "organization", confidence: 92 },
      { id: "node-3", label: "Safe House Alpha", type: "location", confidence: 78 },
      { id: "node-4", label: "Operation Phoenix", type: "event", confidence: 88 },
      { id: "node-5", label: "John Smith", type: "person", confidence: 95 },
      { id: "node-6", label: "Beta Industries", type: "organization", confidence: 70 },
    ];

    const edges: GraphEdge[] = [
      { source: entity.id, target: "node-1", label: "Associate", strength: 0.8 },
      { source: entity.id, target: "node-2", label: "Employee", strength: 0.9 },
      { source: entity.id, target: "node-3", label: "Resides", strength: 0.6 },
      { source: "node-1", target: "node-4", label: "Participant", strength: 0.7 },
      { source: "node-2", target: "node-3", label: "Owns", strength: 0.85 },
      { source: "node-5", target: entity.id, label: "Associate", strength: 0.75 },
      { source: "node-2", target: "node-6", label: "Partner", strength: 0.65 },
    ];

    // Simple circular layout
    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;
    const radius = Math.min(canvas.width, canvas.height) * 0.35;

    const positions = nodes.map((node, i) => {
      if (node.id === entity.id) {
        return { x: centerX, y: centerY };
      }
      const angle = ((i - 1) / (nodes.length - 1)) * 2 * Math.PI;
      return {
        x: centerX + radius * Math.cos(angle),
        y: centerY + radius * Math.sin(angle),
      };
    });

    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw edges
    ctx.lineWidth = 2;
    edges.forEach((edge) => {
      const sourceIdx = nodes.findIndex((n) => n.id === edge.source);
      const targetIdx = nodes.findIndex((n) => n.id === edge.target);
      if (sourceIdx === -1 || targetIdx === -1) return;

      const source = positions[sourceIdx];
      const target = positions[targetIdx];

      // Draw line
      ctx.strokeStyle = `rgba(0, 200, 255, ${edge.strength * 0.5})`;
      ctx.beginPath();
      ctx.moveTo(source.x, source.y);
      ctx.lineTo(target.x, target.y);
      ctx.stroke();

      // Draw label
      const midX = (source.x + target.x) / 2;
      const midY = (source.y + target.y) / 2;
      ctx.fillStyle = "#94A3B8";
      ctx.font = "10px monospace";
      ctx.textAlign = "center";
      ctx.fillText(edge.label, midX, midY - 5);
    });

    // Draw nodes
    nodes.forEach((node, i) => {
      const pos = positions[i];
      const isCenter = node.id === entity.id;
      const nodeRadius = isCenter ? 30 : 20;

      // Draw node circle
      ctx.beginPath();
      ctx.arc(pos.x, pos.y, nodeRadius, 0, 2 * Math.PI);
      ctx.fillStyle = isCenter
        ? "rgba(0, 200, 255, 0.3)"
        : `${entityTypeColors[node.type]}40`;
      ctx.fill();
      ctx.strokeStyle = entityTypeColors[node.type];
      ctx.lineWidth = isCenter ? 3 : 2;
      ctx.stroke();

      // Draw label
      ctx.fillStyle = "#F1F5F9";
      ctx.font = isCenter ? "bold 12px sans-serif" : "11px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(node.label, pos.x, pos.y + nodeRadius + 15);

      // Draw confidence badge
      ctx.font = "9px monospace";
      ctx.fillStyle = "#94A3B8";
      ctx.fillText(`${node.confidence}%`, pos.x, pos.y + nodeRadius + 27);
    });
  }, [entity, isLoading, zoom, filterType]);

  if (isLoading) {
    return (
      <div className="flex-1 p-6">
        <Skeleton className="h-full w-full" />
      </div>
    );
  }

  return (
    <div className="flex h-full">
      {/* Graph Canvas */}
      <div className="flex-1 flex flex-col">
        {/* Graph Controls */}
        <div className="flex items-center justify-between border-b border-border bg-card/20 px-4 py-2">
          <div className="flex items-center gap-2">
            <Select value={filterType} onValueChange={setFilterType}>
              <SelectTrigger className="h-8 w-[180px]">
                <SelectValue placeholder="Filter by type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Relationships</SelectItem>
                <SelectItem value="person">Persons Only</SelectItem>
                <SelectItem value="organization">Organizations Only</SelectItem>
                <SelectItem value="location">Locations Only</SelectItem>
                <SelectItem value="event">Events Only</SelectItem>
              </SelectContent>
            </Select>
            <Badge variant="secondary" className="text-xs">
              23 connections
            </Badge>
          </div>

          <div className="flex items-center gap-1">
            <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => setZoom(z => Math.min(z + 0.2, 2))}>
              <ZoomIn className="h-4 w-4" />
            </Button>
            <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => setZoom(z => Math.max(z - 0.2, 0.5))}>
              <ZoomOut className="h-4 w-4" />
            </Button>
            <Button variant="ghost" size="icon" className="h-8 w-8">
              <RefreshCw className="h-4 w-4" />
            </Button>
            <Button variant="ghost" size="icon" className="h-8 w-8">
              <Maximize2 className="h-4 w-4" />
            </Button>
            <Button variant="ghost" size="icon" className="h-8 w-8">
              <Download className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* Canvas */}
        <div className="flex-1 bg-background/50 p-4">
          <canvas
            ref={canvasRef}
            className="h-full w-full rounded-md border border-border bg-card/20"
            style={{ transform: `scale(${zoom})` }}
          />
        </div>

        {/* Graph Legend */}
        <div className="border-t border-border bg-card/20 px-4 py-2">
          <div className="flex items-center gap-4 text-xs">
            <span className="text-muted-foreground font-medium">Legend:</span>
            {Object.entries(entityTypeColors).map(([type, color]) => {
              const Icon = entityIcons[type as keyof typeof entityIcons];
              return (
                <div key={type} className="flex items-center gap-1.5">
                  <div
                    className="h-3 w-3 rounded-full border-2"
                    style={{ borderColor: color, backgroundColor: `${color}40` }}
                  />
                  <Icon className="h-3 w-3" style={{ color }} />
                  <span className="capitalize">{type}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Relationship Details Sidebar */}
      <div className="w-80 border-l border-border bg-card/20">
        <div className="border-b border-border px-4 py-3">
          <h3 className="text-sm font-semibold">Relationship Details</h3>
        </div>
        <ScrollArea className="h-[calc(100%-3rem)]">
          <div className="space-y-2 p-4">
            {selectedNode ? (
              <Card>
                <CardHeader>
                  <CardTitle className="text-sm">{selectedNode.label}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-xs text-muted-foreground">
                    Confidence: {selectedNode.confidence}%
                  </p>
                </CardContent>
              </Card>
            ) : (
              <>
                <p className="text-xs text-muted-foreground mb-3">
                  Click a node to view relationship details
                </p>
                {/* Sample relationship cards */}
                {[
                  { name: "Jane Doe", type: "person", relation: "Associate", strength: 85 },
                  { name: "Acme Corp", type: "organization", relation: "Employee", strength: 92 },
                  { name: "Safe House Alpha", type: "location", relation: "Resides", strength: 78 },
                ].map((rel, idx) => {
                  const Icon = entityIcons[rel.type as keyof typeof entityIcons];
                  return (
                    <Card key={idx} className="cursor-pointer hover:bg-accent/10 transition-colors">
                      <CardContent className="p-3">
                        <div className="flex items-start gap-2">
                          <div
                            className="mt-0.5 h-8 w-8 rounded-full border-2 flex items-center justify-center"
                            style={{
                              borderColor: entityTypeColors[rel.type as keyof typeof entityTypeColors],
                              backgroundColor: `${entityTypeColors[rel.type as keyof typeof entityTypeColors]}20`,
                            }}
                          >
                            <Icon className="h-4 w-4" style={{ color: entityTypeColors[rel.type as keyof typeof entityTypeColors] }} />
                          </div>
                          <div className="flex-1">
                            <p className="text-sm font-medium">{rel.name}</p>
                            <p className="text-xs text-muted-foreground">{rel.relation}</p>
                            <div className="mt-1 flex items-center gap-2">
                              <Badge variant="outline" className="text-2xs capitalize">
                                {rel.type}
                              </Badge>
                              <span className="text-2xs text-muted-foreground mono-numbers">
                                {rel.strength}%
                              </span>
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </>
            )}
          </div>
        </ScrollArea>
      </div>
    </div>
  );
}
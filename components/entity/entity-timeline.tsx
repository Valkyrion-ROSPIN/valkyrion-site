"use client";

import { useState } from "react";
import { Entity } from "@/lib/types/entities";
import { useEntityTimeline } from "@/hooks/use-entity-timeline";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Calendar,
  MapPin,
  Users,
  FileText,
  AlertTriangle,
  CheckCircle,
  Filter,
  Download,
} from "lucide-react";
import { cn } from "@/lib/utils";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface EntityTimelineProps {
  entity: Entity;
}

interface TimelineEvent {
  id: string;
  timestamp: string;
  type: "meeting" | "transaction" | "communication" | "movement" | "alert" | "update";
  severity: "critical" | "high" | "medium" | "low" | "info";
  title: string;
  description: string;
  location?: string;
  participants?: string[];
  metadata?: Record<string, any>;
}

const severityStyles = {
  critical: "border-status-critical bg-status-critical/10",
  high: "border-destructive bg-destructive/10",
  medium: "border-status-alert bg-status-alert/10",
  low: "border-status-active bg-status-active/10",
  info: "border-primary bg-primary/10",
};

const severityColors = {
  critical: "bg-status-critical",
  high: "bg-destructive",
  medium: "bg-status-alert",
  low: "bg-status-active",
  info: "bg-primary",
};

const typeIcons = {
  meeting: Users,
  transaction: FileText,
  communication: FileText,
  movement: MapPin,
  alert: AlertTriangle,
  update: CheckCircle,
};

// Mock timeline data
const mockTimelineData: TimelineEvent[] = [
  {
    id: "evt-1",
    timestamp: "2024-11-25T14:30:00Z",
    type: "alert",
    severity: "critical",
    title: "Suspicious Activity Detected",
    description: "Multiple high-value transactions detected in offshore accounts",
    location: "Zurich, Switzerland",
    participants: ["John Doe", "Acme Corp"],
  },
  {
    id: "evt-2",
    timestamp: "2024-11-24T09:15:00Z",
    type: "meeting",
    severity: "high",
    title: "Undisclosed Meeting",
    description: "Meeting with known associates at undisclosed location",
    location: "District 7, Sector G",
    participants: ["Jane Smith", "Bob Johnson"],
  },
  {
    id: "evt-3",
    timestamp: "2024-11-23T16:45:00Z",
    type: "communication",
    severity: "medium",
    title: "Encrypted Communication",
    description: "Encrypted message sent via secure channel",
    participants: ["Unknown Contact"],
  },
  {
    id: "evt-4",
    timestamp: "2024-11-22T11:20:00Z",
    type: "movement",
    severity: "info",
    title: "Border Crossing",
    description: "Subject crossed international border",
    location: "Geneva → Paris",
  },
  {
    id: "evt-5",
    timestamp: "2024-11-20T08:00:00Z",
    type: "transaction",
    severity: "high",
    title: "Large Financial Transaction",
    description: "Wire transfer of $2.5M to offshore account",
    location: "Cayman Islands",
  },
  {
    id: "evt-6",
    timestamp: "2024-11-18T14:30:00Z",
    type: "update",
    severity: "info",
    title: "Entity Profile Updated",
    description: "New associate added to profile",
    participants: ["Agent Anderson"],
  },
];

export function EntityTimeline({ entity }: EntityTimelineProps) {
  const [filterType, setFilterType] = useState<string>("all");
  const [filterSeverity, setFilterSeverity] = useState<string>("all");
  const { isLoading } = useEntityTimeline(entity.id);

  // Use mock data for now
  const events = mockTimelineData;

  const filteredEvents = events.filter((event) => {
    const typeMatch = filterType === "all" || event.type === filterType;
    const severityMatch = filterSeverity === "all" || event.severity === filterSeverity;
    return typeMatch && severityMatch;
  });

  if (isLoading) {
    return (
      <div className="flex-1 space-y-4 p-6">
        {[...Array(5)].map((_, i) => (
          <Skeleton key={i} className="h-24 w-full" />
        ))}
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col">
      {/* Timeline Controls */}
      <div className="flex items-center justify-between border-b border-border bg-card/20 px-4 py-2">
        <div className="flex items-center gap-2">
          <Select value={filterType} onValueChange={setFilterType}>
            <SelectTrigger className="h-8 w-[140px]">
              <SelectValue placeholder="Event Type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Events</SelectItem>
              <SelectItem value="meeting">Meetings</SelectItem>
              <SelectItem value="transaction">Transactions</SelectItem>
              <SelectItem value="communication">Communications</SelectItem>
              <SelectItem value="movement">Movements</SelectItem>
              <SelectItem value="alert">Alerts</SelectItem>
            </SelectContent>
          </Select>

          <Select value={filterSeverity} onValueChange={setFilterSeverity}>
            <SelectTrigger className="h-8 w-[140px]">
              <SelectValue placeholder="Severity" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Severity</SelectItem>
              <SelectItem value="critical">Critical</SelectItem>
              <SelectItem value="high">High</SelectItem>
              <SelectItem value="medium">Medium</SelectItem>
              <SelectItem value="low">Low</SelectItem>
              <SelectItem value="info">Info</SelectItem>
            </SelectContent>
          </Select>

          <Badge variant="secondary" className="text-xs">
            {filteredEvents.length} events
          </Badge>
        </div>

        <div className="flex items-center gap-1">
          <Button variant="ghost" size="icon" className="h-8 w-8">
            <Filter className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="icon" className="h-8 w-8">
            <Download className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Timeline */}
      <ScrollArea className="flex-1">
        <div className="relative px-8 py-6">
          {/* Vertical timeline line */}
          <div className="absolute left-12 top-0 bottom-0 w-0.5 bg-border" />

          {/* Timeline events */}
          <div className="space-y-6">
            {filteredEvents.map((event) => {
              const Icon = typeIcons[event.type];

              return (
                <div key={event.id} className="relative flex gap-4">
                  {/* Timeline marker */}
                  <div className="relative flex flex-col items-center">
                    <div
                      className={cn(
                        "z-10 flex h-8 w-8 items-center justify-center rounded-full border-2",
                        severityColors[event.severity]
                      )}
                    >
                      <Icon className="h-4 w-4 text-background" />
                    </div>
                  </div>

                  {/* Event card */}
                  <Card
                    className={cn(
                      "flex-1 border-l-4 transition-all hover:shadow-lg",
                      severityStyles[event.severity]
                    )}
                  >
                    <CardContent className="p-4">
                      <div className="space-y-2">
                        {/* Header */}
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex-1">
                            <div className="flex items-center gap-2">
                              <h4 className="text-sm font-semibold">{event.title}</h4>
                              <Badge
                                variant="outline"
                                className={cn(
                                  "text-2xs capitalize",
                                  event.severity === "critical" && "border-status-critical text-status-critical",
                                  event.severity === "high" && "border-destructive text-destructive",
                                  event.severity === "medium" && "border-status-alert text-status-alert"
                                )}
                              >
                                {event.severity}
                              </Badge>
                              <Badge variant="outline" className="text-2xs capitalize">
                                {event.type}
                              </Badge>
                            </div>
                          </div>
                          <div className="flex items-center gap-1 text-2xs text-muted-foreground">
                            <Calendar className="h-3 w-3" />
                            <span className="mono-numbers">
                              {new Date(event.timestamp).toLocaleString()}
                            </span>
                          </div>
                        </div>

                        {/* Description */}
                        <p className="text-sm text-muted-foreground">
                          {event.description}
                        </p>

                        {/* Metadata */}
                        <div className="flex flex-wrap gap-3 text-2xs text-muted-foreground">
                          {event.location && (
                            <div className="flex items-center gap-1">
                              <MapPin className="h-3 w-3" />
                              <span>{event.location}</span>
                            </div>
                          )}
                          {event.participants && event.participants.length > 0 && (
                            <div className="flex items-center gap-1">
                              <Users className="h-3 w-3" />
                              <span>{event.participants.join(", ")}</span>
                            </div>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              );
            })}
          </div>

          {/* End of timeline marker */}
          <div className="relative flex gap-4 mt-6">
            <div className="relative flex flex-col items-center">
              <div className="z-10 flex h-6 w-6 items-center justify-center rounded-full border-2 border-muted bg-background">
                <div className="h-2 w-2 rounded-full bg-muted" />
              </div>
            </div>
            <div className="flex-1 py-1">
              <p className="text-xs text-muted-foreground">End of timeline</p>
            </div>
          </div>
        </div>
      </ScrollArea>
    </div>
  );
}
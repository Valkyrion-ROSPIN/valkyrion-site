"use client";

import { Entity } from "@/lib/types/entities";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import {
  LayoutList,
  Network,
  Clock,
  Map,
  FileText,
  DollarSign,
  Bell,
  History,
} from "lucide-react";
import { EntityOverview } from "./entity-overview";
import { RelationshipGraph } from "./relationship-graph";
import { EntityTimeline } from "./entity-timeline";
import { EntityMapView } from "./entity-map-view";
import { AttachedMediaGrid } from "./attached-media-grid";
import { AuditLogTable } from "./audit-log-table";

interface EntityTabsProps {
  entity: Entity;
}

const tabs = [
  { id: "overview", label: "Overview", icon: LayoutList },
  { id: "relationships", label: "Relationships", icon: Network, badge: "23" },
  { id: "timeline", label: "Timeline", icon: Clock, badge: "156" },
  { id: "map", label: "Map", icon: Map },
  { id: "documents", label: "Documents", icon: FileText, badge: "42" },
  { id: "financials", label: "Financials", icon: DollarSign },
  { id: "alerts", label: "Alerts", icon: Bell, badge: "3" },
  { id: "audit", label: "Audit Log", icon: History },
];

export function EntityTabs({ entity }: EntityTabsProps) {
  return (
    <Tabs defaultValue="overview" className="flex h-full flex-col">
      {/* Tab Navigation */}
      <div className="border-b border-border bg-card/20 px-2">
        <TabsList className="h-11 bg-transparent">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <TabsTrigger
                key={tab.id}
                value={tab.id}
                className="gap-2 data-[state=active]:bg-background"
              >
                <Icon className="h-3.5 w-3.5" />
                <span className="text-xs">{tab.label}</span>
                {tab.badge && (
                  <Badge
                    variant="secondary"
                    className="ml-1 h-4 px-1 text-2xs"
                  >
                    {tab.badge}
                  </Badge>
                )}
              </TabsTrigger>
            );
          })}
        </TabsList>
      </div>

      {/* Tab Content */}
      <div className="flex-1 overflow-hidden">
        <TabsContent value="overview" className="h-full m-0 data-[state=active]:flex data-[state=active]:flex-col">
          <EntityOverview entity={entity} />
        </TabsContent>

        <TabsContent value="relationships" className="h-full m-0 data-[state=active]:flex data-[state=active]:flex-col">
          <RelationshipGraph entity={entity} />
        </TabsContent>

        <TabsContent value="timeline" className="h-full m-0 data-[state=active]:flex data-[state=active]:flex-col">
          <EntityTimeline entity={entity} />
        </TabsContent>

        <TabsContent value="map" className="h-full m-0 data-[state=active]:flex data-[state=active]:flex-col">
          <EntityMapView entity={entity} />
        </TabsContent>

        <TabsContent value="documents" className="h-full m-0 data-[state=active]:flex data-[state=active]:flex-col">
          <AttachedMediaGrid entity={entity} />
        </TabsContent>

        <TabsContent value="financials" className="h-full m-0 p-6">
          <div className="flex h-full items-center justify-center text-muted-foreground">
            <div className="text-center">
              <DollarSign className="mx-auto h-12 w-12 mb-4 opacity-50" />
              <p className="text-sm">Financial analysis module</p>
              <p className="text-xs mt-1">Coming soon</p>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="alerts" className="h-full m-0 p-6">
          <div className="flex h-full items-center justify-center text-muted-foreground">
            <div className="text-center">
              <Bell className="mx-auto h-12 w-12 mb-4 opacity-50" />
              <p className="text-sm">Signals & Alerts module</p>
              <p className="text-xs mt-1">Coming soon</p>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="audit" className="h-full m-0 data-[state=active]:flex data-[state=active]:flex-col">
          <AuditLogTable entity={entity} />
        </TabsContent>
      </div>
    </Tabs>
  );
}
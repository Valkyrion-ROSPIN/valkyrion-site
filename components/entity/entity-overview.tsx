"use client";

import { Entity } from "@/lib/types/entities";
import { ScrollArea } from "@/components/ui/scroll-area";
import { PropertiesTable } from "./properties-table";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  Info,
  CheckCircle,
  TrendingUp,
  Activity,
} from "lucide-react";

interface EntityOverviewProps {
  entity: Entity;
}

export function EntityOverview({ entity }: EntityOverviewProps) {
  return (
    <ScrollArea className="flex-1">
      <div className="space-y-6 p-6">
        {/* Key Insights Panel */}
        <div className="grid gap-4 md:grid-cols-3">
          <Card className="border-primary/30">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-status-active" />
                Risk Assessment
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <div className="flex justify-between text-xs">
                  <span className="text-muted-foreground">Overall Risk</span>
                  <span className="font-bold text-status-alert">HIGH</span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
                  <div className="h-full w-[75%] bg-status-alert" />
                </div>
                <p className="text-2xs text-muted-foreground mt-2">
                  Based on confidence score, recent activity, and associated entities
                </p>
              </div>
            </CardContent>
          </Card>

          <Card className="border-primary/30">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm flex items-center gap-2">
                <Activity className="h-4 w-4 text-primary" />
                Recent Activity
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <div className="text-2xl font-bold mono-numbers">24</div>
                <p className="text-2xs text-muted-foreground">
                  Events in the last 30 days
                </p>
                <div className="flex gap-1 mt-2">
                  <Badge variant="outline" className="text-2xs">+8 this week</Badge>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-primary/30">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm flex items-center gap-2">
                <CheckCircle className="h-4 w-4 text-status-active" />
                Data Quality
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <div className="text-2xl font-bold mono-numbers">{entity.confidence}%</div>
                <p className="text-2xs text-muted-foreground">
                  Confidence level based on source verification
                </p>
                <div className="flex gap-1 mt-2">
                  <Badge variant="outline" className="text-2xs border-status-active text-status-active">
                    Verified
                  </Badge>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Entity Description */}
        {entity.metadata?.description && (
          <Card>
            <CardHeader>
              <CardTitle className="text-sm flex items-center gap-2">
                <Info className="h-4 w-4" />
                Description
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm leading-relaxed text-muted-foreground">
                {entity.metadata.description}
              </p>
            </CardContent>
          </Card>
        )}

        <Separator />

        {/* Properties Table */}
        <div>
          <h3 className="text-lg font-semibold mb-4">Entity Properties</h3>
          <PropertiesTable entity={entity} />
        </div>

        {/* System Metadata */}
        <Card className="bg-muted/20">
          <CardHeader>
            <CardTitle className="text-sm">System Metadata</CardTitle>
          </CardHeader>
          <CardContent>
            <dl className="grid grid-cols-2 gap-3 text-xs">
              <div>
                <dt className="text-muted-foreground">Entity ID</dt>
                <dd className="font-mono mt-1">{entity.id}</dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Classification</dt>
                <dd className="mt-1">
                  <Badge variant="outline" className="font-mono text-2xs">
                    {entity.classification}
                  </Badge>
                </dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Created At</dt>
                <dd className="font-mono mt-1">
                  {new Date(entity.createdAt).toLocaleString()}
                </dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Last Modified</dt>
                <dd className="font-mono mt-1">
                  {new Date(entity.updatedAt).toLocaleString()}
                </dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Created By</dt>
                <dd className="mt-1">{entity.createdBy}</dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Status</dt>
                <dd className="mt-1">
                  <Badge
                    variant="outline"
                    className={
                      entity.status === "active"
                        ? "border-status-active text-status-active"
                        : ""
                    }
                  >
                    {entity.status}
                  </Badge>
                </dd>
              </div>
            </dl>
          </CardContent>
        </Card>
      </div>
    </ScrollArea>
  );
}
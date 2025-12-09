"use client";

import { useState } from "react";
import { Entity } from "@/lib/types/entities";
import { useEntityAuditLog } from "@/hooks/use-entity-audit-log";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card, CardContent } from "@/components/ui/card";
import {
  Plus,
  Edit,
  Trash,
  Eye,
  Link,
  FileText,
  Clock,
  ChevronDown,
  ChevronRight,
} from "lucide-react";
import { cn, getInitials } from "@/lib/utils";

interface EntityAuditLogProps {
  entity: Entity;
}

interface AuditLogEntry {
  id: string;
  timestamp: string;
  action: "created" | "updated" | "viewed" | "linked" | "deleted" | "exported";
  user: {
    id: string;
    name: string;
    avatar?: string;
  };
  changes?: {
    field: string;
    oldValue: any;
    newValue: any;
  }[];
  metadata?: Record<string, any>;
}

const actionIcons = {
  created: Plus,
  updated: Edit,
  viewed: Eye,
  linked: Link,
  deleted: Trash,
  exported: FileText,
};

const actionColors = {
  created: "text-status-active",
  updated: "text-primary",
  viewed: "text-muted-foreground",
  linked: "text-blue-400",
  deleted: "text-destructive",
  exported: "text-purple-400",
};

const mockAuditLog: AuditLogEntry[] = [
  {
    id: "audit-1",
    timestamp: "2024-11-25T14:30:00Z",
    action: "updated",
    user: { id: "user-1", name: "Agent Anderson" },
    changes: [
      { field: "status", oldValue: "inactive", newValue: "active" },
      { field: "confidence", oldValue: 75, newValue: 85 },
    ],
  },
  {
    id: "audit-2",
    timestamp: "2024-11-24T09:15:00Z",
    action: "linked",
    user: { id: "user-2", name: "Agent Smith" },
    metadata: { targetEntity: "Acme Corp (ORG-000042)" },
  },
  {
    id: "audit-3",
    timestamp: "2024-11-23T16:45:00Z",
    action: "viewed",
    user: { id: "user-3", name: "Agent Johnson" },
  },
  {
    id: "audit-4",
    timestamp: "2024-11-22T11:20:00Z",
    action: "updated",
    user: { id: "user-1", name: "Agent Anderson" },
    changes: [
      { field: "occupation", oldValue: "Unknown", newValue: "CEO" },
      { field: "tags", oldValue: ["suspect"], newValue: ["suspect", "high-value"] },
    ],
  },
  {
    id: "audit-5",
    timestamp: "2024-11-20T08:00:00Z",
    action: "exported",
    user: { id: "user-4", name: "Agent Williams" },
    metadata: { format: "PDF", reason: "Intelligence Brief" },
  },
  {
    id: "audit-6",
    timestamp: "2024-11-18T14:30:00Z",
    action: "created",
    user: { id: "user-1", name: "Agent Anderson" },
  },
];

export function AuditLogTable({ entity }: EntityAuditLogProps) {
  const [expandedRows, setExpandedRows] = useState<Set<string>>(new Set());
  useEntityAuditLog(entity.id); // Hook called for side effects, data comes from mock

  const toggleRow = (id: string) => {
    const newExpanded = new Set(expandedRows);
    if (newExpanded.has(id)) {
      newExpanded.delete(id);
    } else {
      newExpanded.add(id);
    }
    setExpandedRows(newExpanded);
  };

  return (
    <div className="flex h-full flex-col">
      {/* Header */}
      <div className="border-b border-border bg-card/20 px-4 py-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 text-muted-foreground" />
            <span className="text-sm font-medium">Complete Audit Trail</span>
            <Badge variant="secondary" className="text-xs">
              {mockAuditLog.length} entries
            </Badge>
          </div>
          <Button variant="outline" size="sm" className="h-8">
            <FileText className="mr-2 h-4 w-4" />
            Export Log
          </Button>
        </div>
      </div>

      {/* Audit Table */}
      <ScrollArea className="flex-1">
        <Table>
          <TableHeader className="sticky top-0 bg-card/50 backdrop-blur-sm z-10">
            <TableRow>
              <TableHead className="w-[50px]"></TableHead>
              <TableHead className="w-[180px]">Timestamp</TableHead>
              <TableHead className="w-[120px]">Action</TableHead>
              <TableHead>User</TableHead>
              <TableHead>Details</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {mockAuditLog.map((entry) => {
              const Icon = actionIcons[entry.action];
              const isExpanded = expandedRows.has(entry.id);
              const hasDetails = (entry.changes && entry.changes.length > 0) || entry.metadata;

              return (
                <>
                  <TableRow key={entry.id} className="group">
                    <TableCell>
                      {hasDetails && (
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-6 w-6"
                          onClick={() => toggleRow(entry.id)}
                        >
                          {isExpanded ? (
                            <ChevronDown className="h-4 w-4" />
                          ) : (
                            <ChevronRight className="h-4 w-4" />
                          )}
                        </Button>
                      )}
                    </TableCell>
                    <TableCell className="font-mono text-xs text-muted-foreground">
                      {new Date(entry.timestamp).toLocaleString()}
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className="gap-1 capitalize">
                        <Icon className={cn("h-3 w-3", actionColors[entry.action])} />
                        {entry.action}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Avatar className="h-6 w-6">
                          <AvatarImage src={entry.user.avatar} alt={entry.user.name} />
                          <AvatarFallback className="text-2xs">
                            {getInitials(entry.user.name)}
                          </AvatarFallback>
                        </Avatar>
                        <span className="text-sm">{entry.user.name}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      {entry.changes && entry.changes.length > 0 && (
                        <span className="text-xs text-muted-foreground">
                          {entry.changes.length} field{entry.changes.length > 1 ? "s" : ""}{" "}
                          changed
                        </span>
                      )}
                      {entry.metadata && (
                        <span className="text-xs text-muted-foreground">
                          {Object.keys(entry.metadata).length} metadata item
                          {Object.keys(entry.metadata).length > 1 ? "s" : ""}
                        </span>
                      )}
                    </TableCell>
                  </TableRow>

                  {/* Expanded details row */}
                  {isExpanded && hasDetails && (
                    <TableRow>
                      <TableCell colSpan={5} className="bg-muted/20 p-4">
                        <Card className="border-0 shadow-none bg-transparent">
                          <CardContent className="p-0">
                            {entry.changes && entry.changes.length > 0 && (
                              <div className="space-y-2">
                                <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                                  Changes
                                </h4>
                                <div className="space-y-2">
                                  {entry.changes.map((change, idx) => (
                                    <div
                                      key={idx}
                                      className="flex items-start gap-4 text-sm bg-card/50 rounded p-2 border border-border"
                                    >
                                      <div className="flex-1">
                                        <p className="font-medium text-xs text-muted-foreground mb-1">
                                          {change.field}
                                        </p>
                                        <div className="flex items-center gap-2">
                                          <Badge
                                            variant="outline"
                                            className="bg-destructive/10 text-destructive border-destructive/30 font-mono text-xs"
                                          >
                                            {JSON.stringify(change.oldValue)}
                                          </Badge>
                                          <span className="text-muted-foreground">→</span>
                                          <Badge
                                            variant="outline"
                                            className="bg-status-active/10 text-status-active border-status-active/30 font-mono text-xs"
                                          >
                                            {JSON.stringify(change.newValue)}
                                          </Badge>
                                        </div>
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            )}

                            {entry.metadata && (
                              <div className="space-y-2 mt-3">
                                <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                                  Metadata
                                </h4>
                                <div className="grid grid-cols-2 gap-2">
                                  {Object.entries(entry.metadata).map(([key, value]) => (
                                    <div
                                      key={key}
                                      className="text-xs bg-card/50 rounded p-2 border border-border"
                                    >
                                      <span className="text-muted-foreground">{key}:</span>{" "}
                                      <span className="font-medium">{String(value)}</span>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            )}
                          </CardContent>
                        </Card>
                      </TableCell>
                    </TableRow>
                  )}
                </>
              );
            })}
          </TableBody>
        </Table>
      </ScrollArea>
    </div>
  );
}
"use client";

import { useQuery } from "@tanstack/react-query";
import { getAuditLogs } from "@/lib/api-client";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { Search, Shield, User, FileText, Trash2, Edit } from "lucide-react";
import { useState } from "react";

export default function AuditPage() {
  const [search, setSearch] = useState("");
  const [entityTypeFilter, setEntityTypeFilter] = useState<string>("");

  const { data: auditLogs, isLoading } = useQuery({
    queryKey: ["audit-logs", entityTypeFilter],
    queryFn: async () => {
      const result = await getAuditLogs({ entityType: entityTypeFilter || undefined });
      return (result || []) as any[];
    },
  });

  const filteredLogs = (auditLogs || []) as any[];
  const filteredLogsList = filteredLogs.filter((log: any) => {
    if (!search) return true;
    const searchLower = search.toLowerCase();
    return (
      log.action?.toLowerCase().includes(searchLower) ||
      log.entityType?.toLowerCase().includes(searchLower) ||
      log.actorUser?.name?.toLowerCase().includes(searchLower) ||
      log.metadata?.description?.toLowerCase().includes(searchLower)
    );
  });

  const getActionIcon = (action: string) => {
    switch (action) {
      case "CREATE":
        return FileText;
      case "UPDATE":
        return Edit;
      case "DELETE":
        return Trash2;
      default:
        return Shield;
    }
  };

  const getActionColor = (action: string) => {
    switch (action) {
      case "CREATE":
        return "text-status-active";
      case "UPDATE":
        return "text-status-warning";
      case "DELETE":
        return "text-status-critical";
      default:
        return "text-slate-400";
    }
  };

  return (
    <div className="h-[calc(100vh-3rem)] w-full bg-valk-bg text-slate-100 overflow-auto">
      <div className="p-3 space-y-3">
        {/* Header */}
        <div className="valk-panel p-3">
          <div className="flex items-center justify-between">
            <div>
              <p className="valk-panel-title">AUDIT LOG</p>
              <p className="font-mono text-xs text-slate-300 mt-0.5">
                SYSTEM ACTIVITY TRACKING · {filteredLogsList.length} ENTRIES
              </p>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="valk-panel p-3">
          <div className="grid grid-cols-2 gap-3">
            <div className="relative">
              <Search className="absolute left-2 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <Input
                placeholder="Search audit log..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-8 bg-slate-900/80 border-slate-800 text-slate-100"
              />
            </div>
            <select
              value={entityTypeFilter}
              onChange={(e) => setEntityTypeFilter(e.target.value)}
              className="rounded-lg border border-slate-800 bg-slate-900/80 px-3 py-2 text-xs text-slate-100"
            >
              <option value="">All Entity Types</option>
              <option value="Mission">Mission</option>
              <option value="Alert">Alert</option>
              <option value="Task">Task</option>
              <option value="User">User</option>
              <option value="Rule">Rule</option>
            </select>
          </div>
        </div>

        {/* Audit Log Table */}
        <div className="valk-panel p-3">
          <ScrollArea className="h-[calc(100vh-20rem)]">
            {isLoading ? (
              <div className="text-center text-slate-400 py-8">
                Loading audit logs...
              </div>
            ) : filteredLogsList.length === 0 ? (
              <div className="text-center text-slate-400 py-8">
                No audit log entries found
              </div>
            ) : (
              <div className="space-y-2">
                {filteredLogsList.map((log: any) => {
                  const ActionIcon = getActionIcon(log.action);
                  const actionColor = getActionColor(log.action);

                  return (
                    <div
                      key={log.id}
                      className="valk-interactive p-3"
                    >
                      <div className="flex items-start gap-3">
                        <div className={cn("mt-0.5", actionColor)}>
                          <ActionIcon className="h-4 w-4" />
                        </div>
                        <div className="flex-1 space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="font-medium text-slate-100 text-xs">
                              {log.action}
                            </span>
                            <span className="font-mono text-[10px] text-slate-500">
                              {log.entityType}
                            </span>
                            {log.entityId && (
                              <span className="font-mono text-[10px] text-slate-600">
                                ID: {log.entityId.slice(0, 8)}...
                              </span>
                            )}
                          </div>
                          <div className="flex items-center gap-2 text-[10px] text-slate-400">
                            <User className="h-3 w-3" />
                            <span>{log.actorUser?.name || "System"}</span>
                            <span>·</span>
                            <span className="font-mono">
                              {new Date(log.createdAt).toISOString().slice(0, 19)}Z
                            </span>
                          </div>
                          {log.metadata && (
                            <p className="text-[11px] text-slate-300">
                              {JSON.stringify(log.metadata)}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </ScrollArea>
        </div>
      </div>
    </div>
  );
}


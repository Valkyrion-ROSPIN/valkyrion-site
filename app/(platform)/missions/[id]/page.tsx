"use client";

import { useParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { getMissionById, getMissionEvents } from "@/lib/api-client";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  AlertTriangle,
  Clock,
  Play,
  Download,
  Globe2,
  Activity,
  Target,
  Loader2,
} from "lucide-react";
import Link from "next/link";

export default function MissionConsolePage() {
  const params = useParams();
  const missionId = params.id as string;

  const { data: mission, isLoading: missionLoading } = useQuery<any>({
    queryKey: ["mission", missionId],
    queryFn: () => getMissionById(missionId),
    enabled: !!missionId,
  });
  
  const missionData = mission as any;

  const { data: events, isLoading: eventsLoading } = useQuery({
    queryKey: ["mission-events", missionId],
    queryFn: () => getMissionEvents(missionId),
    enabled: !!missionId,
  });

  const eventsList = (events || []) as any[];

  if (missionLoading) {
    return (
      <div className="flex h-[calc(100vh-3rem)] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-valk-cyan-soft" />
      </div>
    );
  }

  if (!missionData) {
    return (
      <div className="flex h-[calc(100vh-3rem)] items-center justify-center">
        <p className="text-slate-400">Mission not found</p>
      </div>
    );
  }

  const kpis = [
    {
      label: "ACTIVE ALERTS",
      value: missionData?._count?.alerts || 0,
      icon: AlertTriangle,
      color: "text-status-critical",
    },
    {
      label: "AOIS MONITORED",
      value: missionData?._count?.aois || 0,
      icon: Target,
      color: "text-status-active",
    },
    {
      label: "TASKS OPEN",
      value: missionData?._count?.tasks || 0,
      icon: Activity,
      color: "text-status-warning",
    },
    {
      label: "EVENTS LOGGED",
      value: eventsList.length,
      icon: Clock,
      color: "text-valk-cyan-soft",
    },
  ];

  return (
    <div className="h-[calc(100vh-3rem)] w-full bg-valk-bg text-slate-100 overflow-auto">
      <div className="p-3 space-y-3">
        {/* Header */}
        <div className="valk-panel p-3">
          <div className="flex items-center justify-between">
            <div>
              <p className="valk-panel-title">{missionData?.name || 'Unknown Mission'}</p>
              <p className="font-mono text-xs text-slate-300 mt-0.5">
                      {missionData?.code || 'N/A'} · {missionData?.status || 'UNKNOWN'} · {missionData?.division?.name || 'No Division'}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Button className="valk-button-ghost" size="sm">
                <Play className="h-4 w-4" />
              </Button>
              <Button className="valk-button-ghost" size="sm">
                <Download className="h-4 w-4" />
              </Button>
              <Link href={`/map?missionId=${missionId}`}>
                <Button className="valk-button-ghost" size="sm">
                  <Globe2 className="h-4 w-4" />
                </Button>
              </Link>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-12 gap-3">
          {/* Left: KPIs & Rules */}
          <div className="col-span-3 space-y-3">
            {/* KPIs */}
            <div className="valk-panel p-3">
              <div className="valk-panel-header mb-2">
                <p className="valk-panel-title">MISSION KPIS</p>
              </div>
              <div className="space-y-2">
                {kpis.map((kpi) => {
                  const Icon = kpi.icon;
                  return (
                    <div
                      key={kpi.label}
                      className="flex items-center justify-between rounded-lg border border-slate-800/80 bg-slate-950/80 p-2"
                    >
                      <div className="flex items-center gap-2">
                        <Icon className={`h-4 w-4 ${kpi.color}`} />
                        <span className="valk-data-label">{kpi.label}</span>
                      </div>
                      <span className="valk-data-value">{kpi.value}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Rules Triggered */}
            <div className="valk-panel p-3">
              <div className="valk-panel-header mb-2">
                <p className="valk-panel-title">RULES TRIGGERED</p>
              </div>
              <div className="space-y-1">
                <div className="rounded-lg border border-slate-800/80 bg-slate-950/80 p-2 text-xs">
                  <p className="text-slate-100 font-medium">
                    Auto-task High Severity Thermal Alerts
                  </p>
                  <p className="font-mono text-[10px] text-slate-500 mt-0.5">
                    Triggered 3 times
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Center: Timeline */}
          <div className="col-span-6">
            <div className="valk-panel p-3 h-full flex flex-col">
              <div className="valk-panel-header mb-2">
                <p className="valk-panel-title">MISSION TIMELINE</p>
              </div>
              <ScrollArea className="flex-1">
                <ul className="space-y-3">
                  {eventsLoading ? (
                    <li className="text-center text-slate-400 py-8">
                      <Loader2 className="h-6 w-6 animate-spin mx-auto mb-2" />
                      Loading events...
                    </li>
                  ) : eventsList.length === 0 ? (
                    <li className="text-center text-slate-400 py-8">
                      No events yet
                    </li>
                  ) : (
                    eventsList.map((event: any, index: number) => (
                      <li
                        key={event.id}
                        className="relative flex items-start gap-3 text-xs"
                      >
                        <div className="mt-0.5 flex flex-col items-center">
                          <span className="h-2 w-2 rounded-full bg-valk-cyan-soft shadow-[0_0_12px_rgba(34,211,238,0.8)]" />
                          {index < eventsList.length - 1 && (
                            <span className="mt-1 h-full w-px bg-slate-800" />
                          )}
                        </div>
                        <div className="flex-1 rounded-lg border border-slate-800/80 bg-slate-950/80 px-2.5 py-2 shadow-sm">
                          <div className="mb-1 flex items-center justify-between">
                            <span className="font-mono text-[10px] text-slate-400">
                              {new Date(event.timestamp).toISOString().slice(11, 19)}Z
                            </span>
                            <span
                              className={cn(
                                "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-medium uppercase",
                                event.eventType.includes("ALERT") &&
                                  "bg-status-critical/10 text-status-critical",
                                event.eventType.includes("TASK") &&
                                  "bg-status-warning/10 text-status-warning",
                                event.eventType.includes("RULE") &&
                                  "bg-status-active/10 text-status-active"
                              )}
                            >
                              {event.eventType.replace("_", " ")}
                            </span>
                          </div>
                          <p className="text-xs text-slate-100">
                            {event.metadata?.title || event.eventType}
                          </p>
                        </div>
                      </li>
                    ))
                  )}
                </ul>
              </ScrollArea>
            </div>
          </div>

          {/* Right: Selected Details */}
          <div className="col-span-3">
            <div className="valk-panel p-3 h-full flex flex-col">
              <div className="valk-panel-header mb-2">
                <p className="valk-panel-title">SELECTED OBJECT</p>
              </div>
              <div className="flex-1 space-y-3 text-xs">
                <div>
                  <div className="valk-data-label">MISSION STATUS</div>
                  <div className="valk-data-value mt-0.5">{missionData?.status || 'UNKNOWN'}</div>
                </div>
                <div>
                  <div className="valk-data-label">START TIME</div>
                  <div className="valk-data-value mt-0.5">
                    {missionData?.startTime ? new Date(missionData.startTime).toISOString().slice(0, 19) + 'Z' : 'N/A'}
                  </div>
                </div>
                <div>
                  <div className="valk-data-label">DESCRIPTION</div>
                  <p className="text-[11px] text-slate-300 mt-0.5">
                    {missionData?.description || "No description"}
                  </p>
                </div>
                <div className="pt-2 border-t border-slate-800/70">
                  <Button className="valk-button-primary w-full" size="sm">
                    CREATE TASK
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}


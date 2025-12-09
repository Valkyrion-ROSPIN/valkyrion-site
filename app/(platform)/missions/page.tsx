"use client";

import { useQuery } from "@tanstack/react-query";
import { getMissions } from "@/lib/api-client";
import Link from "next/link";
import { cn } from "@/lib/utils";
import {
  Activity,
  Target,
  AlertTriangle,
  ArrowRight,
  Loader2,
} from "lucide-react";

export default function MissionsPage() {
  const { data: missions, isLoading } = useQuery({
    queryKey: ["missions"],
    queryFn: async () => {
      const result = await getMissions();
      return (result || []) as any[];
    },
  });
  
  const missionsList = (missions || []) as any[];

  return (
    <div className="h-[calc(100vh-3rem)] w-full bg-valk-bg text-slate-100 overflow-auto">
      <div className="p-3 space-y-3">
        {/* Header */}
        <div className="valk-panel p-3">
          <div className="flex items-center justify-between">
            <div>
              <p className="valk-panel-title">MISSIONS</p>
              <p className="font-mono text-xs text-slate-300 mt-0.5">
                ACTIVE OPERATIONS · {missionsList.length} TOTAL
              </p>
            </div>
          </div>
        </div>

        {/* Missions Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {isLoading ? (
            <div className="col-span-full flex items-center justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-valk-cyan-soft" />
            </div>
          ) : missionsList.length === 0 ? (
            <div className="col-span-full text-center text-slate-400 py-12">
              No missions found
            </div>
          ) : (
            missionsList.map((mission: any) => (
              <Link key={mission.id} href={`/missions/${mission.id}`}>
                <div className="valk-panel p-3 cursor-pointer transition-all hover:border-valk-cyan-soft/40 hover:shadow-valk-hover">
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex-1">
                      <p className="text-xs font-medium text-slate-100">
                        {mission.name}
                      </p>
                      <p className="font-mono text-[10px] text-slate-400 mt-0.5">
                        {mission.code}
                      </p>
                    </div>
                    <span
                      className={cn(
                        "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-medium uppercase",
                        mission.status === "ACTIVE" &&
                          "bg-status-active/10 text-status-active",
                        mission.status === "PLANNED" &&
                          "bg-status-warning/10 text-status-warning",
                        mission.status === "COMPLETED" &&
                          "bg-slate-600/10 text-slate-400"
                      )}
                    >
                      {mission.status}
                    </span>
                  </div>
                  {mission.description && (
                    <p className="text-[11px] text-slate-300 mb-3 line-clamp-2">
                      {mission.description}
                    </p>
                  )}
                  <div className="grid grid-cols-3 gap-2 mb-3">
                    <div className="flex items-center gap-1">
                      <AlertTriangle className="h-3 w-3 text-status-critical" />
                      <span className="font-mono text-[10px] text-slate-400">
                        {mission._count?.alerts || 0}
                      </span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Target className="h-3 w-3 text-status-active" />
                      <span className="font-mono text-[10px] text-slate-400">
                        {mission._count?.aois || 0}
                      </span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Activity className="h-3 w-3 text-status-warning" />
                      <span className="font-mono text-[10px] text-slate-400">
                        {mission._count?.tasks || 0}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between text-[10px] text-slate-500">
                    <span className="font-mono">
                      {mission.division?.name || "No Division"}
                    </span>
                    <ArrowRight className="h-3 w-3" />
                  </div>
                </div>
              </Link>
            ))
          )}
        </div>
      </div>
    </div>
  );
}


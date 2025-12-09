"use client";

import { useQuery } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { cn, formatRelativeTime } from "@/lib/utils";
import { getDashboardSummary, getRecentActivity } from "@/lib/api-client";
import { useAlerts } from "@/hooks/use-alerts";
import {
  Users,
  Building,
  MapPin,
  Calendar,
  Package,
  TrendingUp,
  AlertTriangle,
  Activity,
  Clock,
  Target,
  CheckSquare,
} from "lucide-react";

export default function DashboardPage() {
  const router = useRouter();
  
  const { data: summary, isLoading: summaryLoading } = useQuery({
    queryKey: ["dashboard-summary"],
    queryFn: () => getDashboardSummary(),
    staleTime: 30 * 1000, // 30 seconds
  });

  const { data: alerts = [], isLoading: alertsLoading } = useAlerts();

  const { data: recentActivities = [], isLoading: activitiesLoading } = useQuery({
    queryKey: ["recent-activity"],
    queryFn: () => getRecentActivity(10),
    staleTime: 30 * 1000, // 30 seconds
    refetchInterval: 60 * 1000, // Refetch every minute
  });

  // Get recent alerts (last 5, sorted by time)
  // Filter by status: NEW, IN_PROGRESS, or undefined (which means NEW in database)
  const activeAlerts = alerts
    .filter((a) => {
      const status = a.status?.toUpperCase();
      return !status || status === "NEW" || status === "IN_PROGRESS" || status === "ACKNOWLEDGED";
    })
    .sort((a, b) => new Date(b.time).getTime() - new Date(a.time).getTime()) // Sort by time, newest first
    .slice(0, 5)
    .map((alert) => ({
      id: alert.id,
      severity: alert.severity.toLowerCase(),
      message: alert.title,
      time: formatRelativeTime(alert.time),
      alert,
    }));

  // Entity stats from summary (placeholder for now - entities not in current schema)
  const entityStats = [
    { type: "Persons", count: 0, change: "+0", icon: Users, color: "text-entity-person" },
    { type: "Organizations", count: 0, change: "+0", icon: Building, color: "text-entity-organization" },
    { type: "Locations", count: 0, change: "+0", icon: MapPin, color: "text-entity-location" },
    { type: "Events", count: 0, change: "+0", icon: Calendar, color: "text-entity-event" },
    { type: "Assets", count: 0, change: "+0", icon: Package, color: "text-entity-asset" },
  ];
  return (
    <div className="h-[calc(100vh-3rem)] w-full bg-valk-bg text-slate-100 overflow-auto">
      <div className="p-3 space-y-3">
        {/* Header */}
        <div className="valk-panel p-3">
          <div className="flex items-center justify-between">
            <div>
              <p className="valk-panel-title">OPERATIONS DASHBOARD</p>
              <p className="font-mono text-xs text-slate-300 mt-0.5">
                REAL-TIME INTELLIGENCE OVERVIEW
              </p>
            </div>
            <span className="flex items-center gap-1 text-[10px] font-mono text-slate-500">
              LIVE
              <span className="valk-status-dot-active" />
            </span>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-5">
          <div className="valk-panel p-3">
            <div className="flex items-center justify-between mb-2">
              <p className="valk-data-label">ALERTS</p>
              <AlertTriangle className="h-4 w-4 text-status-warning" />
            </div>
            <div className="font-mono text-xl font-semibold text-slate-100 mb-1">
              {summaryLoading ? "..." : (summary?.alerts?.last24h || 0).toLocaleString()}
            </div>
            <div className="flex items-center text-[10px] text-slate-400">
              <TrendingUp className="mr-1 h-3 w-3 text-status-active" />
              <span className="text-status-active font-mono">
                {summaryLoading ? "..." : (summary?.alerts?.last7days || 0)}
              </span>
              <span className="ml-1">last 7 days</span>
            </div>
          </div>
          <div className="valk-panel p-3">
            <div className="flex items-center justify-between mb-2">
              <p className="valk-data-label">TASKS</p>
              <CheckSquare className="h-4 w-4 text-status-active" />
            </div>
            <div className="font-mono text-xl font-semibold text-slate-100 mb-1">
              {summaryLoading ? "..." : (summary?.tasks?.total || 0).toLocaleString()}
            </div>
            <div className="flex items-center text-[10px] text-slate-400">
              <TrendingUp className="mr-1 h-3 w-3 text-status-active" />
              <span className="text-status-active font-mono">
                {summaryLoading ? "..." : (summary?.tasks?.byStatus?.OPEN || 0)}
              </span>
              <span className="ml-1">open</span>
            </div>
          </div>
          <div className="valk-panel p-3">
            <div className="flex items-center justify-between mb-2">
              <p className="valk-data-label">MISSIONS</p>
              <Target className="h-4 w-4 text-valk-cyan-soft" />
            </div>
            <div className="font-mono text-xl font-semibold text-slate-100 mb-1">
              {summaryLoading ? "..." : (summary?.missions?.active || 0).toLocaleString()}
            </div>
            <div className="flex items-center text-[10px] text-slate-400">
              <TrendingUp className="mr-1 h-3 w-3 text-status-active" />
              <span className="text-status-active font-mono">
                {summaryLoading ? "..." : (summary?.missions?.total || 0)}
              </span>
              <span className="ml-1">total</span>
            </div>
          </div>
          <div className="valk-panel p-3">
            <div className="flex items-center justify-between mb-2">
              <p className="valk-data-label">HIGH SEVERITY</p>
              <AlertTriangle className="h-4 w-4 text-status-critical" />
            </div>
            <div className="font-mono text-xl font-semibold text-slate-100 mb-1">
              {summaryLoading ? "..." : ((summary?.alerts?.bySeverity24h?.HIGH || 0) + (summary?.alerts?.bySeverity24h?.CRITICAL || 0)).toLocaleString()}
            </div>
            <div className="flex items-center text-[10px] text-slate-400">
              <TrendingUp className="mr-1 h-3 w-3 text-status-active" />
              <span className="text-status-active font-mono">
                {summaryLoading ? "..." : ((summary?.alerts?.bySeverity7d?.HIGH || 0) + (summary?.alerts?.bySeverity7d?.CRITICAL || 0))}
              </span>
              <span className="ml-1">last 7 days</span>
            </div>
          </div>
          <div className="valk-panel p-3">
            <div className="flex items-center justify-between mb-2">
              <p className="valk-data-label">RESOLVED</p>
              <CheckSquare className="h-4 w-4 text-status-active" />
            </div>
            <div className="font-mono text-xl font-semibold text-slate-100 mb-1">
              {summaryLoading ? "..." : (summary?.tasks?.byStatus?.DONE || 0).toLocaleString()}
            </div>
            <div className="flex items-center text-[10px] text-slate-400">
              <TrendingUp className="mr-1 h-3 w-3 text-status-active" />
              <span className="text-status-active font-mono">
                {summaryLoading ? "..." : (summary?.tasks?.byStatus?.IN_PROGRESS || 0)}
              </span>
              <span className="ml-1">in progress</span>
            </div>
          </div>
        </div>

        <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-7">
          {/* Active Alerts */}
          <div className="valk-panel col-span-4 p-3">
            <div className="valk-panel-header mb-2">
              <p className="valk-panel-title flex items-center gap-2">
                <AlertTriangle className="h-3 w-3 text-status-warning" />
                ACTIVE ALERTS
              </p>
              <span className="rounded-full bg-status-critical/10 px-2 py-0.5 font-mono text-[10px] text-status-critical">
                {activeAlerts.length}
              </span>
            </div>
            <div className="space-y-2">
              {alertsLoading ? (
                <div className="text-center py-4 text-slate-400 text-xs">Loading alerts...</div>
              ) : activeAlerts.length === 0 ? (
                <div className="text-center py-4 text-slate-500 text-xs">No active alerts</div>
              ) : (
                activeAlerts.map((alert) => (
                  <div
                    key={alert.id}
                    className="valk-interactive cursor-pointer"
                    onClick={() => router.push(`/alerts/${alert.alert.id}`)}
                  >
                    <div className="flex items-start gap-2">
                      <span className={cn(
                        "valk-status-dot mt-0.5",
                        (alert.severity === "high" || alert.severity === "critical") && "valk-status-dot-critical",
                        alert.severity === "medium" && "valk-status-dot-warning",
                        alert.severity === "low" && "valk-status-dot-active",
                      )} />
                      <div className="flex-1 space-y-1">
                        <p className="text-xs font-medium leading-none text-slate-100">{alert.message}</p>
                        <div className="flex items-center gap-2">
                          <span className={cn(
                            "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-medium uppercase",
                            (alert.severity === "high" || alert.severity === "critical") && "bg-status-critical/10 text-status-critical",
                            alert.severity === "medium" && "bg-status-warning/10 text-status-warning",
                            alert.severity === "low" && "bg-status-active/10 text-status-active",
                          )}>
                            {alert.severity}
                          </span>
                          <span className="font-mono text-[10px] text-slate-500">{alert.time}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Recent Activity */}
          <div className="valk-panel col-span-3 p-3">
            <div className="valk-panel-header mb-2">
              <p className="valk-panel-title flex items-center gap-2">
                <Activity className="h-3 w-3 text-valk-cyan-soft" />
                RECENT ACTIVITY
              </p>
            </div>
            <div className="space-y-2">
              {activitiesLoading ? (
                <div className="text-center py-4 text-slate-400 text-xs">Loading activities...</div>
              ) : recentActivities.length === 0 ? (
                <div className="text-center py-4 text-slate-500 text-xs">No recent activity</div>
              ) : (
                recentActivities.map((activity) => (
                  <div key={activity.id} className="flex items-start gap-2 text-xs">
                    <span className={cn(
                      "valk-status-dot mt-1",
                      activity.status === "critical" && "valk-status-dot-critical",
                      activity.status === "warning" && "valk-status-dot-warning",
                      activity.status === "normal" && "valk-status-dot-active",
                    )} />
                    <div className="flex-1 space-y-1">
                      <p className="text-xs leading-tight">
                        <span className="font-medium text-slate-100">{activity.user}</span>
                        <span className="text-slate-400"> {activity.type}d </span>
                        <span className="text-valk-cyan-soft">{activity.entity}</span>
                      </p>
                      <div className="flex items-center gap-1 font-mono text-[10px] text-slate-500">
                        <Clock className="h-3 w-3" />
                        {formatRelativeTime(activity.time)}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="valk-panel p-3">
          <div className="valk-panel-header mb-2">
            <p className="valk-panel-title">QUICK ACTIONS</p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
            <button className="valk-interactive flex flex-col items-center justify-center gap-2 p-3">
              <Users className="h-5 w-5 text-valk-cyan-soft" />
              <span className="text-[10px] font-medium uppercase tracking-wide">Create Person</span>
            </button>
            <button className="valk-interactive flex flex-col items-center justify-center gap-2 p-3">
              <Building className="h-5 w-5 text-valk-cyan-soft" />
              <span className="text-[10px] font-medium uppercase tracking-wide">Create Organization</span>
            </button>
            <button className="valk-interactive flex flex-col items-center justify-center gap-2 p-3">
              <Calendar className="h-5 w-5 text-valk-cyan-soft" />
              <span className="text-[10px] font-medium uppercase tracking-wide">Create Event</span>
            </button>
            <button className="valk-interactive flex flex-col items-center justify-center gap-2 p-3">
              <MapPin className="h-5 w-5 text-valk-cyan-soft" />
              <span className="text-[10px] font-medium uppercase tracking-wide">Create Location</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
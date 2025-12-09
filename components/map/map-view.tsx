"use client";

import { useMemo, useState, useEffect } from "react";
import { GlobePanel } from "@/components/map/globe-panel";
import { useAlerts } from "@/hooks/use-alerts";
import { useAOIs } from "@/hooks/use-aois";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn, formatDateTime } from "@/lib/utils";
import { AlertTriangle, Clock, Globe2, Radar, Activity } from "lucide-react";

export function MapView() {
  const { data: alerts = [], isLoading: alertsLoading, error: alertsError } = useAlerts();
  const { data: aois = [], isLoading: aoisLoading, error: aoisError } = useAOIs();
  
  
  const [selectedAlertId, setSelectedAlertId] = useState<string | undefined>();
  const [timelinePosition, setTimelinePosition] = useState(50); // 0-100
  // Only filter by timeline if user has moved the slider from default (50%)
  // Otherwise show all alerts
  const [hasUserMovedTimeline, setHasUserMovedTimeline] = useState(false);

  // Set initial selected alert when alerts load
  useEffect(() => {
    if (alerts.length > 0 && !selectedAlertId) {
      setSelectedAlertId(alerts[0]?.id);
    }
  }, [alerts, selectedAlertId]);

  // Reset timeline position when alerts load (so all alerts are visible by default)
  useEffect(() => {
    if (alerts.length > 0 && !hasUserMovedTimeline) {
      // Set timeline to middle of alert time range
      const timestamps = alerts.map((a) => new Date(a.time).getTime());
      if (timestamps.length > 0) {
        const min = Math.min(...timestamps);
        const max = Math.max(...timestamps);
        const mid = (min + max) / 2;
        const range = max - min || 1;
        const position = ((mid - min) / range) * 100;
        setTimelinePosition(Math.max(0, Math.min(100, position)));
      }
    }
  }, [alerts, hasUserMovedTimeline]);

  const [minTime, maxTime] = useMemo(() => {
    if (alerts.length === 0) {
      // Use a stable default date instead of Date.now() to avoid hydration mismatch
      const defaultDate = new Date("2025-01-01T00:00:00Z").getTime();
      return [defaultDate, defaultDate];
    }
    const timestamps = alerts.map((a) => new Date(a.time).getTime());
    return [Math.min(...timestamps), Math.max(...timestamps)];
  }, [alerts]);

  const currentTime = useMemo(() => {
    const t = minTime + ((maxTime - minTime) * timelinePosition) / 100;
    return t;
  }, [minTime, maxTime, timelinePosition]);
  
  const filteredAlerts = useMemo(() => {
    if (alerts.length === 0) return [];
    // If user hasn't moved timeline, show all alerts
    if (!hasUserMovedTimeline) return alerts;
    
    const windowMs = 2 * 60 * 60 * 1000; // ±2 hours
    const windowStart = currentTime - windowMs;
    const windowEnd = currentTime + windowMs;
    const filtered = alerts.filter((a) => {
      const ts = new Date(a.time).getTime();
      return ts >= windowStart && ts <= windowEnd;
    });
    // Return filtered alerts even if empty - this allows alerts to disappear from globe
    return filtered;
  }, [currentTime, alerts, hasUserMovedTimeline]);

  const effectiveAlerts = filteredAlerts;

  const timeWindowLabel = useMemo(() => {
    const centerTime = new Date(currentTime);
    return `Showing alerts around ${centerTime.toLocaleString("en-US", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      timeZone: "UTC",
      timeZoneName: "short",
    })} (± 2h)`;
  }, [currentTime]);

  const selectedAlert =
    effectiveAlerts.find((a) => a.id === selectedAlertId) ?? effectiveAlerts[0] ?? null;

  return (
    <div className="h-[calc(100vh-3rem)] w-full bg-valk-bg text-slate-100">
      <div className="grid h-full grid-cols-[320px_minmax(0,1fr)_360px] grid-rows-[minmax(0,1fr)_120px] gap-3 p-3">
        {/* Left: Threats / Intel */}
        <div className="valk-panel row-span-1 flex flex-col overflow-hidden p-3">
          <div className="valk-panel-header mb-2">
            <p className="valk-panel-title flex items-center gap-2">
              <Radar className="h-3 w-3 text-valk-cyan-soft" />
              THREATS &amp; INTEL
            </p>
            <span className="flex items-center gap-1 text-[10px] font-mono text-slate-500">
              LIVE
              <span className="valk-status-dot-active" />
            </span>
          </div>
          <ScrollArea className="flex-1">
            <div className="space-y-2">
              {alertsLoading ? (
                <div className="flex items-center justify-center py-8 text-slate-400">
                  <p className="text-xs font-mono">LOADING ALERTS...</p>
                </div>
              ) : alertsError ? (
                <div className="flex flex-col items-center justify-center py-8 text-center">
                  <AlertTriangle className="h-8 w-8 text-status-critical mb-3 opacity-50" />
                  <p className="text-xs text-slate-400">Error loading alerts</p>
                  <p className="text-[10px] text-slate-500 mt-1">Please refresh the page</p>
                </div>
              ) : effectiveAlerts.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-8 text-center">
                  <Radar className="h-8 w-8 text-slate-600 mb-3 opacity-50" />
                  <p className="text-xs text-slate-400">No alerts found</p>
                  <p className="text-[10px] text-slate-500 mt-1">
                    {alerts.length === 0 
                      ? "Alerts will appear here when detected"
                      : "No alerts in selected time range"}
                  </p>
                </div>
              ) : (
                effectiveAlerts.map((alert) => (
                <button
                  key={alert.id}
                  type="button"
                  onClick={() => setSelectedAlertId(alert.id)}
                  className={cn(
                    "valk-interactive w-full",
                    selectedAlertId === alert.id && "valk-interactive-selected",
                  )}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1">
                      <p className="text-xs font-medium text-slate-100">
                        {alert.title}
                      </p>
                      <p className="mt-0.5 font-mono text-[10px] text-slate-400">
                        {alert.aoiName}
                      </p>
                    </div>
                    <span className={cn(
                      "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-medium uppercase",
                      (alert.severity === "high" || alert.severity === "critical") && "bg-status-critical/10 text-status-critical",
                      alert.severity === "medium" && "bg-status-warning/10 text-status-warning",
                      alert.severity === "low" && "bg-status-active/10 text-status-active",
                    )}>
                      {alert.severity}
                    </span>
                  </div>
                  <div className="mt-1 flex items-center gap-1 font-mono text-[10px] text-slate-500">
                    <Clock className="h-3 w-3" />
                    <span>{formatDateTime(alert.time)}</span>
                  </div>
                </button>
                ))
              )}

              {effectiveAlerts.length > 0 && (
                <div className="mt-4 space-y-2 rounded-lg border border-slate-800/80 bg-slate-950/80 p-2">
                  <div className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.22em] text-slate-500">
                    <Activity className="h-3 w-3 text-status-active" />
                    ANALYST RECOMMENDATIONS
                  </div>
                  <p className="text-[11px] leading-snug text-slate-300">
                    Prioritise monitoring of high-severity movement and thermal alerts along the
                    Black Sea corridor. Consider tasking additional SAR passes over critical
                    AOIs within the next 12 hours.
                  </p>
                </div>
              )}
            </div>
          </ScrollArea>
        </div>

        {/* Center: Globe */}
        <div className="row-span-1 flex flex-col">
          <div className="valk-panel flex-1 flex flex-col overflow-hidden p-2">
            <div className="valk-panel-header mb-2">
              <div>
                <p className="valk-panel-title">GLOBAL COVERAGE</p>
                <p className="font-mono text-xs text-slate-300 mt-0.5">
                  CONSTELLATION OPS · BLACK SEA THEATER
                </p>
              </div>
              <Globe2 className="h-4 w-4 text-valk-cyan-soft" />
            </div>
            <div className="flex-1 relative rounded-lg border border-slate-800/70 bg-slate-950/70 overflow-hidden">
              {alertsLoading || aoisLoading ? (
                <div className="flex items-center justify-center h-full font-mono text-xs text-slate-400">
                  INITIALIZING...
                </div>
              ) : (
                <GlobePanel
                  alerts={effectiveAlerts}
                  aois={aois}
                  selectedAlertId={selectedAlert?.id}
                  onSelectAlert={setSelectedAlertId}
                />
              )}
            </div>
          </div>
        </div>

        {/* Right: Alert details */}
        <div className="valk-panel row-span-1 flex flex-col overflow-hidden p-3">
          <div className="valk-panel-header mb-2">
            <p className="valk-panel-title flex items-center gap-2">
              <AlertTriangle className="h-3 w-3 text-status-critical" />
              SELECTED ALERT
            </p>
          </div>
          <div className="flex-1 space-y-3 text-xs">
            {selectedAlert ? (
              <>
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1">
                      <p className="text-xs font-medium text-slate-100">
                        {selectedAlert.title}
                      </p>
                      <p className="mt-0.5 font-mono text-[10px] text-slate-400">
                        {selectedAlert.aoiName}
                      </p>
                    </div>
                    <span className={cn(
                      "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-medium uppercase",
                      (selectedAlert.severity === "high" || selectedAlert.severity === "critical") && "bg-status-critical/10 text-status-critical",
                      selectedAlert.severity === "medium" && "bg-status-warning/10 text-status-warning",
                      selectedAlert.severity === "low" && "bg-status-active/10 text-status-active",
                    )}>
                      {selectedAlert.severity}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <div className="valk-data-label">TIME</div>
                    <div className="valk-data-value">
                      {formatDateTime(selectedAlert.time)}
                    </div>
                  </div>
                  <div>
                    <div className="valk-data-label">CATEGORY</div>
                    <div className="valk-data-value uppercase">
                      {selectedAlert.category}
                    </div>
                  </div>
                  <div>
                    <div className="valk-data-label">LATITUDE</div>
                    <div className="valk-data-value">
                      {selectedAlert.lat.toFixed(4)}°
                    </div>
                  </div>
                  <div>
                    <div className="valk-data-label">LONGITUDE</div>
                    <div className="valk-data-value">
                      {selectedAlert.lon.toFixed(4)}°
                    </div>
                  </div>
                </div>

                <div className="space-y-1">
                  <div className="valk-data-label">DESCRIPTION</div>
                  <p className="text-[11px] leading-snug text-slate-300">
                    {selectedAlert.description}
                  </p>
                </div>

                <div className="space-y-1">
                  <div className="flex items-center justify-between">
                    <div className="valk-data-label">SATELLITE IMAGERY</div>
                    <span className="font-mono text-[10px] text-slate-500">EO / 0.5m</span>
                  </div>
                  <div className="aspect-video w-full rounded-lg border border-slate-800/70 bg-gradient-to-br from-slate-900 to-slate-950 relative overflow-hidden">
                    <div className="absolute inset-0 bg-[radial-gradient(circle_at_1px_1px,#1e293b_1px,transparent_0)] [background-size:12px_12px] opacity-40" />
                    <div className="absolute top-2 left-2 px-2 py-0.5 bg-slate-950/90 border border-slate-800/60 rounded text-[10px] font-mono text-valk-cyan-soft">
                      SAT VIEW · MOCK IMAGERY
                    </div>
                    <div className="absolute inset-x-4 bottom-3 flex items-center justify-between font-mono text-[10px] text-slate-300">
                      <span>PASS: {formatDateTime(selectedAlert.time)}</span>
                      <span className="text-slate-500">VALKYRION FEED</span>
                    </div>
                  </div>
                </div>
              </>
            ) : (
              <div className="flex flex-col items-center justify-center h-full text-center py-8">
                <AlertTriangle className="h-8 w-8 text-slate-600 mb-3 opacity-50" />
                <p className="text-xs text-slate-400">
                  Select an alert on the left or on the globe to see details.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Bottom: Timeline */}
        <div className="valk-panel col-span-3 row-start-2 flex flex-col overflow-hidden px-3 py-2">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-3">
              <button className="valk-button-ghost">
                <Clock className="h-4 w-4" />
              </button>
              <p className="font-mono text-[10px] text-slate-400">
                {timeWindowLabel}
              </p>
            </div>
            <div className="flex items-center gap-2 font-mono text-[10px] text-slate-500">
              <span>{effectiveAlerts.length} ALERT{effectiveAlerts.length !== 1 ? "S" : ""}</span>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <input
              type="range"
              min={0}
              max={100}
              value={timelinePosition}
              onChange={(e) => {
                setTimelinePosition(Number(e.target.value));
                setHasUserMovedTimeline(true);
              }}
              className="w-full accent-valk-cyan-soft"
            />
          </div>
        </div>
      </div>
    </div>
  );
}


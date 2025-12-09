"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getAOIs } from "@/lib/api-client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ScrollArea } from "@/components/ui/scroll-area";
import { AlertTriangle, Plus, Edit, Trash2, CheckCircle, XCircle } from "lucide-react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useToast } from "@/hooks/use-toast";
import { formatDateTime } from "@/lib/utils";

type Alert = {
  id: string;
  title: string;
  description: string;
  aoiName: string;
  lat: number;
  lon: number;
  time: string;
  severity: string;
  category: string;
  status: string;
  missionId?: string;
  aoiId: string;
};

export default function AlertsPage() {
  const { data: session } = useSession();
  const router = useRouter();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [editingAlert, setEditingAlert] = useState<Alert | null>(null);
  const [filters, setFilters] = useState({ severity: "all", status: "all" });

  const { data: alerts = [], isLoading } = useQuery({
    queryKey: ["alerts", filters],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (filters.severity && filters.severity !== "all") params.append("severity", filters.severity);
      if (filters.status && filters.status !== "all") params.append("status", filters.status);
      const response = await fetch(`/api/alerts?${params}`);
      if (!response.ok) throw new Error("Failed to fetch alerts");
      return response.json();
    },
  });

  const { data: aois = [] } = useQuery({
    queryKey: ["aois"],
    queryFn: () => getAOIs(),
  });

  const { data: missions = [] } = useQuery({
    queryKey: ["missions"],
    queryFn: async () => {
      const response = await fetch("/api/missions");
      if (!response.ok) throw new Error("Failed to fetch missions");
      return response.json();
    },
  });

  const createMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await fetch("/api/alerts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "Failed to create alert");
      }
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["alerts"] });
      setIsCreateOpen(false);
      toast({ title: "Success", description: "Alert created successfully" });
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: any }) => {
      const response = await fetch(`/api/alerts/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "Failed to update alert");
      }
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["alerts"] });
      setEditingAlert(null);
      toast({ title: "Success", description: "Alert updated successfully" });
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const response = await fetch(`/api/alerts/${id}`, {
        method: "DELETE",
      });
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "Failed to delete alert");
      }
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["alerts"] });
      toast({ title: "Success", description: "Alert deleted successfully" });
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  const statusMutation = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      const response = await fetch(`/api/alerts/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (!response.ok) throw new Error("Failed to update status");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["alerts"] });
      toast({ title: "Success", description: "Status updated" });
    },
  });

  const getSeverityColor = (severity: string) => {
    switch (severity.toUpperCase()) {
      case "CRITICAL":
        return "bg-red-500/20 text-red-400 border-red-500/30";
      case "HIGH":
        return "bg-orange-500/20 text-orange-400 border-orange-500/30";
      case "MEDIUM":
        return "bg-yellow-500/20 text-yellow-400 border-yellow-500/30";
      case "LOW":
        return "bg-blue-500/20 text-blue-400 border-blue-500/30";
      default:
        return "bg-slate-500/20 text-slate-400 border-slate-500/30";
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "RESOLVED":
        return "bg-green-500/20 text-green-400 border-green-500/30";
      case "ACKNOWLEDGED":
        return "bg-blue-500/20 text-blue-400 border-blue-500/30";
      case "NEW":
        return "bg-yellow-500/20 text-yellow-400 border-yellow-500/30";
      default:
        return "bg-slate-500/20 text-slate-400 border-slate-500/30";
    }
  };

  const canManage = session?.user?.role === "ADMIN" || session?.user?.role === "COMMANDER";

  return (
    <div className="h-[calc(100vh-3rem)] w-full bg-valk-bg text-slate-100 overflow-auto">
      <div className="p-4 space-y-4">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-lg font-semibold tracking-tight">ALERTS</h1>
            <p className="valk-data-label mt-0.5">THREAT DETECTION & MONITORING</p>
          </div>
          {canManage && (
            <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
              <DialogTrigger asChild>
                <Button className="valk-button-primary">
                  <Plus className="h-4 w-4 mr-2" />
                  CREATE ALERT
                </Button>
              </DialogTrigger>
              <DialogContent className="valk-panel border-slate-800 bg-slate-950/95">
                <DialogHeader>
                  <DialogTitle>CREATE NEW ALERT</DialogTitle>
                  <DialogDescription className="valk-data-label">
                    Register a new threat detection or anomaly
                  </DialogDescription>
                </DialogHeader>
                <AlertForm
                  aois={aois}
                  missions={missions}
                  onSubmit={(data) => {
                    createMutation.mutate(data);
                  }}
                  onCancel={() => setIsCreateOpen(false)}
                />
              </DialogContent>
            </Dialog>
          )}
        </div>

        {/* Filters */}
        <div className="valk-panel p-3 flex gap-3">
          <div className="flex-1">
            <Label className="valk-data-label mb-1.5 block">SEVERITY</Label>
            <Select
              value={filters.severity}
              onValueChange={(value) => setFilters({ ...filters, severity: value })}
            >
              <SelectTrigger className="bg-slate-900/80 border-slate-800">
                <SelectValue placeholder="All severities" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All severities</SelectItem>
                <SelectItem value="CRITICAL">Critical</SelectItem>
                <SelectItem value="HIGH">High</SelectItem>
                <SelectItem value="MEDIUM">Medium</SelectItem>
                <SelectItem value="LOW">Low</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="flex-1">
            <Label className="valk-data-label mb-1.5 block">STATUS</Label>
            <Select
              value={filters.status}
              onValueChange={(value) => setFilters({ ...filters, status: value })}
            >
              <SelectTrigger className="bg-slate-900/80 border-slate-800">
                <SelectValue placeholder="All statuses" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All statuses</SelectItem>
                <SelectItem value="NEW">New</SelectItem>
                <SelectItem value="ACKNOWLEDGED">Acknowledged</SelectItem>
                <SelectItem value="RESOLVED">Resolved</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Alerts List */}
        <div className="valk-panel p-3">
          {isLoading ? (
            <div className="text-center py-8 text-slate-400">Loading alerts...</div>
          ) : alerts.length === 0 ? (
            <div className="text-center py-8 text-slate-400">No alerts found</div>
          ) : (
            <ScrollArea className="h-[calc(100vh-20rem)]">
              <div className="space-y-2">
                {alerts.map((alert: Alert) => (
                  <div
                    key={alert.id}
                    className="valk-panel p-3 hover:border-slate-700 transition-colors cursor-pointer"
                    onClick={() => router.push(`/alerts/${alert.id}`)}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <AlertTriangle className="h-4 w-4 text-valk-cyan-soft" />
                          <h3 className="font-semibold text-sm">{alert.title}</h3>
                          <Badge className={getSeverityColor(alert.severity)}>
                            {alert.severity}
                          </Badge>
                          <Badge className={getStatusColor(alert.status)}>
                            {alert.status}
                          </Badge>
                        </div>
                        <p className="text-xs text-slate-400 mb-2">{alert.description}</p>
                        <div className="flex items-center gap-4 text-[10px] text-slate-500">
                          <span>AOI: {alert.aoiName}</span>
                          <span>Category: {alert.category}</span>
                          <span>{formatDateTime(alert.time)}</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        {canManage && (
                          <>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={(e) => {
                                e.stopPropagation();
                                setEditingAlert(alert);
                              }}
                            >
                              <Edit className="h-3 w-3" />
                            </Button>
                            {session?.user?.role === "ADMIN" && (
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  if (confirm("Delete this alert?")) {
                                    deleteMutation.mutate(alert.id);
                                  }
                                }}
                              >
                                <Trash2 className="h-3 w-3 text-red-400" />
                              </Button>
                            )}
                          </>
                        )}
                        {alert.status === "NEW" && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={(e) => {
                              e.stopPropagation();
                              statusMutation.mutate({ id: alert.id, status: "ACKNOWLEDGED" });
                            }}
                          >
                            <CheckCircle className="h-3 w-3 text-green-400" />
                          </Button>
                        )}
                        {alert.status !== "RESOLVED" && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={(e) => {
                              e.stopPropagation();
                              statusMutation.mutate({ id: alert.id, status: "RESOLVED" });
                            }}
                          >
                            <XCircle className="h-3 w-3 text-slate-400" />
                          </Button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </ScrollArea>
          )}
        </div>
      </div>

      {/* Edit Dialog */}
      {editingAlert && (
        <Dialog open={!!editingAlert} onOpenChange={() => setEditingAlert(null)}>
          <DialogContent className="valk-panel border-slate-800 bg-slate-950/95">
            <DialogHeader>
              <DialogTitle>EDIT ALERT</DialogTitle>
              <DialogDescription className="valk-data-label">
                Update alert details
              </DialogDescription>
            </DialogHeader>
            <AlertForm
              alert={editingAlert}
              aois={aois}
              missions={missions}
              onSubmit={(data) => {
                updateMutation.mutate({ id: editingAlert.id, data });
              }}
              onCancel={() => setEditingAlert(null)}
            />
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}

function AlertForm({
  alert,
  aois,
  missions,
  onSubmit,
  onCancel,
}: {
  alert?: Alert;
  aois: any[];
  missions: any[];
  onSubmit: (data: any) => void;
  onCancel: () => void;
}) {
  const [formData, setFormData] = useState({
    title: alert?.title || "",
    description: alert?.description || "",
    severity: alert?.severity || "MEDIUM",
    category: alert?.category || "vehicles",
    aoiId: alert?.aoiId || "",
    missionId: alert?.missionId || undefined,
    status: alert?.status || "NEW",
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <Label className="valk-data-label mb-1.5 block">TITLE</Label>
        <Input
          value={formData.title}
          onChange={(e) => setFormData({ ...formData, title: e.target.value })}
          required
          className="bg-slate-900/80 border-slate-800"
        />
      </div>
      <div>
        <Label className="valk-data-label mb-1.5 block">DESCRIPTION</Label>
        <Textarea
          value={formData.description}
          onChange={(e) => setFormData({ ...formData, description: e.target.value })}
          className="bg-slate-900/80 border-slate-800"
          rows={3}
        />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label className="valk-data-label mb-1.5 block">SEVERITY</Label>
          <Select
            value={formData.severity}
            onValueChange={(value) => setFormData({ ...formData, severity: value })}
          >
            <SelectTrigger className="bg-slate-900/80 border-slate-800">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="LOW">Low</SelectItem>
              <SelectItem value="MEDIUM">Medium</SelectItem>
              <SelectItem value="HIGH">High</SelectItem>
              <SelectItem value="CRITICAL">Critical</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label className="valk-data-label mb-1.5 block">CATEGORY</Label>
          <Select
            value={formData.category}
            onValueChange={(value) => setFormData({ ...formData, category: value })}
          >
            <SelectTrigger className="bg-slate-900/80 border-slate-800">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="vehicles">Vehicles</SelectItem>
              <SelectItem value="construction">Construction</SelectItem>
              <SelectItem value="thermal">Thermal</SelectItem>
              <SelectItem value="ship">Ship</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
      <div>
        <Label className="valk-data-label mb-1.5 block">AOI</Label>
        <Select
          value={formData.aoiId}
          onValueChange={(value) => setFormData({ ...formData, aoiId: value })}
          required
        >
          <SelectTrigger className="bg-slate-900/80 border-slate-800">
            <SelectValue placeholder="Select AOI" />
          </SelectTrigger>
          <SelectContent>
            {aois.map((aoi) => (
              <SelectItem key={aoi.id} value={aoi.id}>
                {aoi.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div>
        <Label className="valk-data-label mb-1.5 block">MISSION (OPTIONAL)</Label>
        <Select
          value={formData.missionId || "none"}
          onValueChange={(value: string) => {
            setFormData({ ...formData, missionId: value === "none" ? undefined : value });
          }}
        >
          <SelectTrigger className="bg-slate-900/80 border-slate-800">
            <SelectValue placeholder="Select mission" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="none">None</SelectItem>
            {missions.map((mission) => (
              <SelectItem key={mission.id} value={mission.id}>
                {mission.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      {alert && (
        <div>
          <Label className="valk-data-label mb-1.5 block">STATUS</Label>
          <Select
            value={formData.status}
            onValueChange={(value) => setFormData({ ...formData, status: value })}
          >
            <SelectTrigger className="bg-slate-900/80 border-slate-800">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="NEW">New</SelectItem>
              <SelectItem value="ACKNOWLEDGED">Acknowledged</SelectItem>
              <SelectItem value="RESOLVED">Resolved</SelectItem>
            </SelectContent>
          </Select>
        </div>
      )}
      <div className="flex justify-end gap-2">
        <Button type="button" variant="ghost" onClick={onCancel}>
          CANCEL
        </Button>
        <Button type="submit" className="valk-button-primary">
          {alert ? "UPDATE" : "CREATE"}
        </Button>
      </div>
    </form>
  );
}


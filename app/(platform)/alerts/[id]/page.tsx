"use client";

import { use, useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import {
  AlertTriangle,
  MapPin,
  Clock,
  CheckCircle,
  XCircle,
  ArrowLeft,
  Plus,
} from "lucide-react";
import { useSession } from "next-auth/react";
import { useToast } from "@/hooks/use-toast";
import Link from "next/link";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

interface AlertDetailPageProps {
  params: Promise<{ id: string }>;
}

export default function AlertDetailPage({ params }: AlertDetailPageProps) {
  const { id } = use(params);
  const { data: session } = useSession();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [isTaskDialogOpen, setIsTaskDialogOpen] = useState(false);

  const { data: alert, isLoading } = useQuery({
    queryKey: ["alert", id],
    queryFn: async () => {
      const response = await fetch(`/api/alerts/${id}`);
      if (!response.ok) throw new Error("Failed to fetch alert");
      return response.json();
    },
  });

  const { data: divisions = [] } = useQuery({
    queryKey: ["divisions"],
    queryFn: async () => {
      const response = await fetch("/api/divisions");
      if (!response.ok) throw new Error("Failed to fetch divisions");
      return response.json();
    },
  });

  const statusMutation = useMutation({
    mutationFn: async (status: string) => {
      const response = await fetch(`/api/alerts/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (!response.ok) throw new Error("Failed to update status");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["alert", id] });
      toast({ title: "Success", description: "Status updated" });
    },
  });

  const createTaskMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await fetch("/api/tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "Failed to create task");
      }
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tasks"] });
      queryClient.invalidateQueries({ queryKey: ["alert", id] });
      setIsTaskDialogOpen(false);
      toast({ title: "Success", description: "Task created successfully" });
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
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

  if (isLoading) {
    return (
      <div className="h-[calc(100vh-3rem)] w-full bg-valk-bg text-slate-100 flex items-center justify-center">
        <div className="text-slate-400">Loading alert...</div>
      </div>
    );
  }

  if (!alert) {
    return (
      <div className="h-[calc(100vh-3rem)] w-full bg-valk-bg text-slate-100 flex items-center justify-center">
        <div className="text-center">
          <AlertTriangle className="h-12 w-12 text-slate-500 mx-auto mb-4" />
          <p className="text-slate-400">Alert not found</p>
          <Link href="/alerts">
            <Button variant="ghost" className="mt-4">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Alerts
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  const canManage = session?.user?.role === "ADMIN" || session?.user?.role === "COMMANDER";

  return (
    <div className="h-[calc(100vh-3rem)] w-full bg-valk-bg text-slate-100 overflow-auto">
      <div className="p-4 space-y-4">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link href="/alerts">
              <Button variant="ghost" size="sm">
                <ArrowLeft className="h-4 w-4" />
              </Button>
            </Link>
            <div>
              <h1 className="text-lg font-semibold tracking-tight">{alert.title}</h1>
              <p className="valk-data-label mt-0.5">ALERT DETAILS & ACTIONS</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Badge className={getSeverityColor(alert.severity)}>{alert.severity}</Badge>
            <Badge className={getStatusColor(alert.status)}>{alert.status}</Badge>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-4">
          {/* Left: Details */}
          <div className="col-span-2 space-y-4">
            <div className="valk-panel p-4">
              <h2 className="valk-panel-title mb-3">DETAILS</h2>
              <div className="space-y-3">
                <div>
                  <Label className="valk-data-label">DESCRIPTION</Label>
                  <p className="text-sm text-slate-300 mt-1">{alert.description || "No description"}</p>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label className="valk-data-label">CATEGORY</Label>
                    <p className="text-sm text-slate-300 mt-1 capitalize">{alert.category}</p>
                  </div>
                  <div>
                    <Label className="valk-data-label">AOI</Label>
                    <p className="text-sm text-slate-300 mt-1">{alert.aoiName}</p>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label className="valk-data-label">LOCATION</Label>
                    <p className="text-sm text-slate-300 mt-1 font-mono">
                      {alert.lat.toFixed(4)}, {alert.lon.toFixed(4)}
                    </p>
                  </div>
                  <div>
                    <Label className="valk-data-label">DETECTED AT</Label>
                    <p className="text-sm text-slate-300 mt-1">
                      {new Date(alert.time).toLocaleString()}
                    </p>
                  </div>
                </div>
                {alert.mission && (
                  <div>
                    <Label className="valk-data-label">MISSION</Label>
                    <Link href={`/missions/${alert.missionId}`}>
                      <p className="text-sm text-valk-cyan-soft mt-1 hover:underline">
                        {alert.mission.name}
                      </p>
                    </Link>
                  </div>
                )}
              </div>
            </div>

            {/* Actions */}
            <div className="valk-panel p-4">
              <h2 className="valk-panel-title mb-3">ACTIONS</h2>
              <div className="flex flex-wrap gap-2">
                {alert.status === "NEW" && (
                  <Button
                    onClick={() => statusMutation.mutate("ACKNOWLEDGED")}
                    className="valk-button-primary"
                  >
                    <CheckCircle className="h-4 w-4 mr-2" />
                    ACKNOWLEDGE
                  </Button>
                )}
                {alert.status !== "RESOLVED" && (
                  <Button
                    onClick={() => statusMutation.mutate("RESOLVED")}
                    variant="ghost"
                  >
                    <XCircle className="h-4 w-4 mr-2" />
                    RESOLVE
                  </Button>
                )}
                {canManage && !alert.task && (
                  <Dialog open={isTaskDialogOpen} onOpenChange={setIsTaskDialogOpen}>
                    <DialogTrigger asChild>
                      <Button className="valk-button-primary">
                        <Plus className="h-4 w-4 mr-2" />
                        CREATE TASK
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="valk-panel border-slate-800 bg-slate-950/95">
                      <DialogHeader>
                        <DialogTitle>CREATE TASK FROM ALERT</DialogTitle>
                        <DialogDescription className="valk-data-label">
                          Create a task linked to this alert
                        </DialogDescription>
                      </DialogHeader>
                      <TaskForm
                        alert={alert}
                        divisions={divisions}
                        onSubmit={(data) => {
                          createTaskMutation.mutate({
                            ...data,
                            alertId: alert.id,
                            missionId: alert.missionId,
                          });
                        }}
                        onCancel={() => setIsTaskDialogOpen(false)}
                      />
                    </DialogContent>
                  </Dialog>
                )}
                {alert.task && (
                  <Link href={`/tasks?taskId=${alert.task.id}`}>
                    <Button variant="ghost">
                      VIEW TASK
                    </Button>
                  </Link>
                )}
              </div>
            </div>
          </div>

          {/* Right: Status & Quick Info */}
          <div className="space-y-4">
            <div className="valk-panel p-4">
              <h2 className="valk-panel-title mb-3">STATUS</h2>
              {canManage && (
                <div className="space-y-2">
                  <Label className="valk-data-label">UPDATE STATUS</Label>
                  <Select
                    value={alert.status}
                    onValueChange={(value) => statusMutation.mutate(value)}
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
              {!canManage && (
                <Badge className={getStatusColor(alert.status)}>{alert.status}</Badge>
              )}
            </div>

            <div className="valk-panel p-4">
              <h2 className="valk-panel-title mb-3">QUICK INFO</h2>
              <div className="space-y-2 text-xs">
                <div className="flex items-center gap-2">
                  <AlertTriangle className="h-3 w-3 text-slate-500" />
                  <span className="valk-data-label">ID:</span>
                  <span className="font-mono text-slate-300">{alert.id}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="h-3 w-3 text-slate-500" />
                  <span className="valk-data-label">Created:</span>
                  <span className="text-slate-300">
                    {new Date(alert.time).toLocaleDateString()}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <MapPin className="h-3 w-3 text-slate-500" />
                  <span className="valk-data-label">Location:</span>
                  <span className="text-slate-300">
                    {alert.lat.toFixed(2)}, {alert.lon.toFixed(2)}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function TaskForm({
  alert,
  divisions,
  onSubmit,
  onCancel,
}: {
  alert: any;
  divisions: any[];
  onSubmit: (data: any) => void;
  onCancel: () => void;
}) {
  const [formData, setFormData] = useState({
    title: `Investigate: ${alert.title}`,
    description: `Task created from alert: ${alert.title}\n\n${alert.description || ""}`,
    priority: "HIGH",
    assignedToDivisionId: alert.mission?.divisionId || "",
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
          rows={4}
        />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label className="valk-data-label mb-1.5 block">PRIORITY</Label>
          <Select
            value={formData.priority}
            onValueChange={(value) => setFormData({ ...formData, priority: value })}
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
          <Label className="valk-data-label mb-1.5 block">ASSIGN TO DIVISION</Label>
          <Select
            value={formData.assignedToDivisionId || "none"}
            onValueChange={(value: string) => {
              setFormData({ ...formData, assignedToDivisionId: value === "none" ? null : value });
            }}
          >
            <SelectTrigger className="bg-slate-900/80 border-slate-800">
              <SelectValue placeholder="Select division" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="none">None</SelectItem>
              {divisions.map((division) => (
                <SelectItem key={division.id} value={division.id}>
                  {division.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>
      <div className="flex justify-end gap-2">
        <Button type="button" variant="ghost" onClick={onCancel}>
          CANCEL
        </Button>
        <Button type="submit" className="valk-button-primary">
          CREATE TASK
        </Button>
      </div>
    </form>
  );
}


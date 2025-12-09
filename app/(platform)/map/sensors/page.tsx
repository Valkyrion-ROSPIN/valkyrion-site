"use client";

import { useState, useMemo } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { SatelliteGlobe } from "@/components/map/satellite-globe";
import { useAOIs } from "@/hooks/use-aois";
import { getSatelliteById, getTasks, createTask } from "@/lib/api-client";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Satellite, Plus, CheckSquare, Clock, AlertTriangle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { cn, formatDateTime } from "@/lib/utils";

export default function SensorGlobePage() {
  const { data: aois = [], isLoading: aoisLoading } = useAOIs();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const [selectedSatelliteId, setSelectedSatelliteId] = useState<string | null>(null);
  const [isTaskDialogOpen, setIsTaskDialogOpen] = useState(false);
  const [filters, setFilters] = useState({
    sensorTypes: ["SAR", "EO", "RF", "MSI"] as string[],
  });

  // Fetch selected satellite details
  const { data: selectedSatellite } = useQuery({
    queryKey: ["satellite", selectedSatelliteId],
    queryFn: () => selectedSatelliteId ? getSatelliteById(selectedSatelliteId) : null,
    enabled: !!selectedSatelliteId,
  });

  // Fetch tasks for selected satellite
  const { data: satelliteTasks = [] } = useQuery({
    queryKey: ["tasks", "satellite", selectedSatelliteId],
    queryFn: () => selectedSatelliteId ? getTasks({ satelliteId: selectedSatelliteId }) : [],
    enabled: !!selectedSatelliteId,
  });

  // Task creation form state
  const [taskForm, setTaskForm] = useState({
    title: "",
    description: "",
    priority: "MEDIUM",
    missionId: "none",
  });

  const createTaskMutation = useMutation({
    mutationFn: async (data: any) => {
      return createTask(data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tasks"] });
      queryClient.invalidateQueries({ queryKey: ["satellite", selectedSatelliteId] });
      setIsTaskDialogOpen(false);
      setTaskForm({ title: "", description: "", priority: "MEDIUM", missionId: "none" });
      toast({ title: "Success", description: "Task created successfully" });
    },
    onError: (error: any) => {
      toast({ 
        title: "Error", 
        description: error.message || "Failed to create task", 
        variant: "destructive" 
      });
    },
  });

  const handleCreateTask = () => {
    if (!selectedSatelliteId || !taskForm.title.trim()) {
      toast({ 
        title: "Error", 
        description: "Please fill in the task title", 
        variant: "destructive" 
      });
      return;
    }

    createTaskMutation.mutate({
      title: taskForm.title,
      description: taskForm.description || undefined,
      priority: taskForm.priority,
      satelliteId: selectedSatelliteId,
      missionId: taskForm.missionId !== "none" ? taskForm.missionId : undefined,
    });
  };

  // Fetch missions for task form
  const { data: missions = [] } = useQuery({
    queryKey: ["missions"],
    queryFn: async () => {
      const response = await fetch("/api/missions");
      if (!response.ok) return [];
      return response.json();
    },
  });

  return (
    <div className="h-[calc(100vh-3rem)] w-full bg-valk-bg text-slate-100">
      <div className="grid h-full grid-cols-[320px_minmax(0,1fr)_360px] gap-3 p-3">
        {/* Left: Filters */}
        <div className="valk-panel flex flex-col overflow-hidden p-3">
          <div className="valk-panel-header mb-2">
            <p className="valk-panel-title flex items-center gap-2">
              <Satellite className="h-3 w-3 text-valk-cyan-soft" />
              SENSOR CAPABILITIES
            </p>
          </div>
          <ScrollArea className="flex-1">
            <div className="space-y-3">
              {/* Sensor Type Filter */}
              <div>
                <div className="valk-data-label mb-2">SENSOR TYPE</div>
                <div className="space-y-2">
                  {(["SAR", "EO", "RF", "MSI"] as const).map((type) => (
                    <div key={type} className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Checkbox
                          checked={filters.sensorTypes.includes(type)}
                          onCheckedChange={(checked) => {
                            setFilters((f) => ({
                              ...f,
                              sensorTypes: checked
                                ? [...f.sensorTypes, type]
                                : f.sensorTypes.filter((t) => t !== type),
                            }));
                          }}
                        />
                        <Label className="text-xs text-slate-300">{type}</Label>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </ScrollArea>
        </div>

        {/* Center: Globe */}
        <div className="flex flex-col">
          <div className="valk-panel flex-1 flex flex-col overflow-hidden p-2">
            <div className="valk-panel-header mb-2">
              <div>
                <p className="valk-panel-title">SATELLITE OPERATIONS CONSOLE</p>
                <p className="font-mono text-xs text-slate-300 mt-0.5">
                  CONSTELLATION OPS · BLACK SEA THEATER
                </p>
              </div>
            </div>
            <div className="flex-1 relative rounded-lg border border-slate-800/70 bg-slate-950/70 overflow-hidden">
              <SatelliteGlobe
                aois={aois}
                selectedSatelliteId={selectedSatelliteId || undefined}
                onSelectSatellite={setSelectedSatelliteId}
                selectedTypes={filters.sensorTypes}
              />
            </div>
          </div>
        </div>

        {/* Right: Satellite Tasking Panel */}
        <div className="valk-panel flex flex-col overflow-hidden p-3">
          <div className="valk-panel-header mb-2">
            <p className="valk-panel-title">SENSOR TASKING</p>
          </div>
          <ScrollArea className="flex-1">
            <div className="space-y-3 text-xs">
              {selectedSatellite ? (
                <>
                  {/* Satellite Info */}
                  <div>
                    <div className="text-xs font-medium text-slate-100 mb-2">
                      {selectedSatellite.name}
                    </div>
                    <div className="space-y-1 mb-3">
                      <div>
                        <div className="valk-data-label">TYPE</div>
                        <div className="valk-data-value uppercase">{selectedSatellite.type}</div>
                      </div>
                      {selectedSatellite.noradId && (
                        <div>
                          <div className="valk-data-label">NORAD ID</div>
                          <div className="valk-data-value">{selectedSatellite.noradId}</div>
                        </div>
                      )}
                      {selectedSatellite.orbitAlt && (
                        <div>
                          <div className="valk-data-label">ALTITUDE</div>
                          <div className="valk-data-value">
                            {(selectedSatellite.orbitAlt / 1000).toFixed(0)} km
                          </div>
                        </div>
                      )}
                      {selectedSatellite.inclination && (
                        <div>
                          <div className="valk-data-label">INCLINATION</div>
                          <div className="valk-data-value">
                            {selectedSatellite.inclination.toFixed(2)}°
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Tasks List */}
                  <div>
                    <div className="valk-data-label mb-2 flex items-center justify-between">
                      <span>TASKS</span>
                      <Dialog open={isTaskDialogOpen} onOpenChange={setIsTaskDialogOpen}>
                        <DialogTrigger asChild>
                          <Button className="valk-button-primary h-6 px-2 text-[10px]">
                            <Plus className="h-3 w-3 mr-1" />
                            CREATE TASK
                          </Button>
                        </DialogTrigger>
                        <DialogContent className="bg-slate-950 border-slate-800 text-slate-100">
                          <DialogHeader>
                            <DialogTitle>Create Task for {selectedSatellite.name}</DialogTitle>
                            <DialogDescription className="text-slate-400">
                              Assign a task to this satellite
                            </DialogDescription>
                          </DialogHeader>
                          <div className="space-y-4 mt-4">
                            <div>
                              <Label className="valk-data-label">TITLE</Label>
                              <Input
                                value={taskForm.title}
                                onChange={(e) => setTaskForm({ ...taskForm, title: e.target.value })}
                                className="mt-1 bg-slate-900 border-slate-700"
                                placeholder="Task title"
                              />
                            </div>
                            <div>
                              <Label className="valk-data-label">DESCRIPTION</Label>
                              <Textarea
                                value={taskForm.description}
                                onChange={(e) => setTaskForm({ ...taskForm, description: e.target.value })}
                                className="mt-1 bg-slate-900 border-slate-700"
                                placeholder="Task description"
                                rows={3}
                              />
                            </div>
                            <div>
                              <Label className="valk-data-label">PRIORITY</Label>
                              <Select
                                value={taskForm.priority}
                                onValueChange={(value) => setTaskForm({ ...taskForm, priority: value })}
                              >
                                <SelectTrigger className="mt-1 bg-slate-900 border-slate-700">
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
                              <Label className="valk-data-label">MISSION (OPTIONAL)</Label>
                              <Select
                                value={taskForm.missionId}
                                onValueChange={(value) => setTaskForm({ ...taskForm, missionId: value })}
                              >
                                <SelectTrigger className="mt-1 bg-slate-900 border-slate-700">
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="none">None</SelectItem>
                                  {missions.map((mission: any) => (
                                    <SelectItem key={mission.id} value={mission.id}>
                                      {mission.name}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            </div>
                            <Button
                              onClick={handleCreateTask}
                              className="valk-button-primary w-full"
                              disabled={createTaskMutation.isPending || !taskForm.title.trim()}
                            >
                              {createTaskMutation.isPending ? "Creating..." : "CREATE TASK"}
                            </Button>
                          </div>
                        </DialogContent>
                      </Dialog>
                    </div>
                    <div className="space-y-2">
                      {satelliteTasks.length === 0 ? (
                        <div className="text-center py-4 text-slate-500 text-xs">
                          No tasks assigned
                        </div>
                      ) : (
                        satelliteTasks.map((task: any) => (
                          <div
                            key={task.id}
                            className="valk-interactive p-2 rounded border border-slate-800/50"
                          >
                            <div className="flex items-start justify-between gap-2">
                              <div className="flex-1">
                                <p className="text-xs font-medium text-slate-100">{task.title}</p>
                                {task.description && (
                                  <p className="text-[10px] text-slate-400 mt-1">{task.description}</p>
                                )}
                              </div>
                              <span className={cn(
                                "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-medium uppercase",
                                (task.priority === "HIGH" || task.priority === "CRITICAL") && "bg-status-critical/10 text-status-critical",
                                task.priority === "MEDIUM" && "bg-status-warning/10 text-status-warning",
                                task.priority === "LOW" && "bg-status-active/10 text-status-active",
                              )}>
                                {task.priority}
                              </span>
                            </div>
                            <div className="mt-2 flex items-center gap-2 text-[10px] text-slate-500">
                              <span className={cn(
                                "px-1.5 py-0.5 rounded uppercase",
                                task.status === "DONE" && "bg-status-active/10 text-status-active",
                                task.status === "IN_PROGRESS" && "bg-status-warning/10 text-status-warning",
                                task.status === "OPEN" && "bg-status-critical/10 text-status-critical",
                              )}>
                                {task.status}
                              </span>
                              {task.createdAt && (
                                <span className="flex items-center gap-1">
                                  <Clock className="h-3 w-3" />
                                  {formatDateTime(task.createdAt)}
                                </span>
                              )}
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </>
              ) : (
                <div className="text-slate-400 text-center py-8 text-xs">
                  Click on a satellite to view details and create tasks
                </div>
              )}
            </div>
          </ScrollArea>
        </div>
      </div>
    </div>
  );
}

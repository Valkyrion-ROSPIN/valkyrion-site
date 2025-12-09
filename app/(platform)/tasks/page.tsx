"use client";

import { useQuery } from "@tanstack/react-query";
import { getTasks } from "@/lib/api-client";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  CheckCircle2,
  Clock,
  AlertCircle,
  XCircle,
  Plus,
} from "lucide-react";

const COLUMNS = [
  { id: "OPEN", label: "OPEN", icon: Clock, color: "text-status-warning" },
  {
    id: "IN_PROGRESS",
    label: "IN PROGRESS",
    icon: AlertCircle,
    color: "text-status-active",
  },
  {
    id: "BLOCKED",
    label: "BLOCKED",
    icon: XCircle,
    color: "text-status-critical",
  },
  {
    id: "DONE",
    label: "DONE",
    icon: CheckCircle2,
    color: "text-status-active",
  },
];

export default function TaskBoardPage() {
  // const queryClient = useQueryClient();

  const { data: tasks, isLoading } = useQuery({
    queryKey: ["tasks"],
    queryFn: async () => {
      const result = await getTasks();
      return (result || []) as any[];
    },
  });
  
  const tasksList = (tasks || []) as any[];

  // Task mutation available for future use
  // const updateTaskMutation = useMutation({
  //   mutationFn: ({ id, updates }: { id: string; updates: any }) =>
  //     updateTask(id, updates),
  //   onSuccess: () => {
  //     queryClient.invalidateQueries({ queryKey: ["tasks"] });
  //   },
  // });

  // const handleStatusChange = (taskId: string, newStatus: string) => {
  //   updateTaskMutation.mutate({ id: taskId, updates: { status: newStatus } });
  // };

  const tasksByStatus = COLUMNS.reduce((acc, col) => {
    acc[col.id] = tasksList.filter((t: any) => t.status === col.id);
    return acc;
  }, {} as Record<string, any[]>);

  return (
    <div className="h-[calc(100vh-3rem)] w-full bg-valk-bg text-slate-100 overflow-auto">
      <div className="p-3 space-y-3">
        {/* Header */}
        <div className="valk-panel p-3">
          <div className="flex items-center justify-between">
            <div>
              <p className="valk-panel-title">TASK BOARD</p>
              <p className="font-mono text-xs text-slate-300 mt-0.5">
                KANBAN VIEW · {tasksList.length} TOTAL TASKS
              </p>
            </div>
            <Button className="valk-button-primary" size="sm">
              <Plus className="h-4 w-4 mr-2" />
              CREATE TASK
            </Button>
          </div>
        </div>

        {/* Kanban Board */}
        <div className="grid grid-cols-4 gap-3 h-[calc(100vh-12rem)]">
          {COLUMNS.map((column) => {
            const Icon = column.icon;
            const columnTasks = tasksByStatus[column.id] || [];

            return (
              <div key={column.id} className="valk-panel flex h-full flex-col">
                <div className="valk-panel-header px-3 py-2">
                  <div className="flex items-center justify-between">
                    <p className="valk-panel-title flex items-center gap-2">
                      <Icon className={`h-3 w-3 ${column.color}`} />
                      {column.label}
                    </p>
                    <span className="rounded-full bg-slate-900/80 px-2 py-0.5 font-mono text-[10px] text-slate-400">
                      {columnTasks.length}
                    </span>
                  </div>
                </div>
                <ScrollArea className="flex-1 p-2">
                  <div className="space-y-2">
                    {isLoading ? (
                      <div className="text-center text-slate-400 py-8 text-xs">
                        Loading...
                      </div>
                    ) : columnTasks.length === 0 ? (
                      <div className="text-center text-slate-500 py-8 text-xs">
                        No tasks
                      </div>
                    ) : (
                      columnTasks.map((task: any) => (
                        <div
                          key={task.id}
                          className="group cursor-pointer rounded-lg border border-slate-800/80 bg-slate-950/90 p-2 text-xs shadow-sm transition-all hover:border-valk-cyan-soft/60 hover:bg-slate-900/80 hover:shadow-valk-hover"
                        >
                          <div className="mb-1 flex items-center justify-between">
                            <p className="font-medium text-slate-100 line-clamp-2">
                              {task.title}
                            </p>
                            <span
                              className={cn(
                                "h-5 w-1.5 rounded-full shadow-[0_0_8px_currentColor]",
                                task.priority === "CRITICAL" &&
                                  "bg-status-critical",
                                task.priority === "HIGH" &&
                                  "bg-status-warning",
                                task.priority === "MEDIUM" &&
                                  "bg-status-active",
                                task.priority === "LOW" && "bg-slate-600"
                              )}
                            />
                          </div>
                          {task.description && (
                            <p className="mb-1 text-[10px] text-slate-400 line-clamp-2">
                              {task.description}
                            </p>
                          )}
                          <div className="mb-1 flex items-center gap-2 flex-wrap">
                            {task.alert?.aoi?.name && (
                              <span className="rounded-full bg-slate-900/80 px-2 py-0.5 font-mono text-[10px]">
                                AOI: {task.alert.aoi.name.toUpperCase()}
                              </span>
                            )}
                            {task.mission?.code && (
                              <span className="rounded-full bg-slate-900/80 px-2 py-0.5 font-mono text-[10px]">
                                {task.mission.code}
                              </span>
                            )}
                          </div>
                          <div className="flex items-center justify-between text-[10px] text-slate-500">
                            <span>
                              {task.assignedToUser?.name ||
                                task.assignedToDivision?.name ||
                                "Unassigned"}
                            </span>
                            {task.dueAt && (
                              <span className="font-mono">
                                Due: {new Date(task.dueAt).toISOString().slice(0, 10)}
                              </span>
                            )}
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </ScrollArea>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}


"use client";

import { use } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Users, ArrowLeft, Shield, Mail, Building, Calendar } from "lucide-react";
import Link from "next/link";
import { Label } from "@/components/ui/label";

interface UserDetailPageProps {
  params: Promise<{ id: string }>;
}

export default function UserDetailPage({ params }: UserDetailPageProps) {
  const { id } = use(params);

  const { data: user, isLoading } = useQuery({
    queryKey: ["user", id],
    queryFn: async () => {
      const response = await fetch(`/api/users/${id}`);
      if (!response.ok) throw new Error("Failed to fetch user");
      return response.json();
    },
  });

  const { data: tasks = [] } = useQuery({
    queryKey: ["tasks", id],
    queryFn: async () => {
      const response = await fetch("/api/tasks");
      if (!response.ok) throw new Error("Failed to fetch tasks");
      const allTasks = await response.json();
      return allTasks.filter(
        (task: any) => task.assignedToUserId === id || task.createdById === id
      );
    },
    enabled: !!user,
  });

  const getRoleColor = (role: string) => {
    switch (role) {
      case "ADMIN":
        return "bg-red-500/20 text-red-400 border-red-500/30";
      case "COMMANDER":
        return "bg-orange-500/20 text-orange-400 border-orange-500/30";
      case "ANALYST":
        return "bg-blue-500/20 text-blue-400 border-blue-500/30";
      case "VIEWER":
        return "bg-slate-500/20 text-slate-400 border-slate-500/30";
      default:
        return "bg-slate-500/20 text-slate-400 border-slate-500/30";
    }
  };

  if (isLoading) {
    return (
      <div className="h-[calc(100vh-3rem)] w-full bg-valk-bg text-slate-100 flex items-center justify-center">
        <div className="text-slate-400">Loading user...</div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="h-[calc(100vh-3rem)] w-full bg-valk-bg text-slate-100 flex items-center justify-center">
        <div className="text-center">
          <Users className="h-12 w-12 text-slate-500 mx-auto mb-4" />
          <p className="text-slate-400">User not found</p>
          <Link href="/admin/users">
            <Button variant="ghost" className="mt-4">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Users
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="h-[calc(100vh-3rem)] w-full bg-valk-bg text-slate-100 overflow-auto">
      <div className="p-4 space-y-4">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link href="/admin/users">
              <Button variant="ghost" size="sm">
                <ArrowLeft className="h-4 w-4" />
              </Button>
            </Link>
            <div>
              <h1 className="text-lg font-semibold tracking-tight">{user.name}</h1>
              <p className="valk-data-label mt-0.5">PERSONNEL PROFILE & ACTIVITY</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Badge className={getRoleColor(user.role)}>{user.role}</Badge>
            <Badge
              className={
                user.status === "ACTIVE"
                  ? "bg-green-500/20 text-green-400 border-green-500/30"
                  : "bg-slate-500/20 text-slate-400 border-slate-500/30"
              }
            >
              {user.status}
            </Badge>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-4">
          {/* Left: Profile Info */}
          <div className="col-span-2 space-y-4">
            <div className="valk-panel p-4">
              <h2 className="valk-panel-title mb-3">PROFILE INFORMATION</h2>
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label className="valk-data-label">EMAIL</Label>
                    <div className="flex items-center gap-2 mt-1">
                      <Mail className="h-3 w-3 text-slate-500" />
                      <p className="text-sm text-slate-300">{user.email}</p>
                    </div>
                  </div>
                  <div>
                    <Label className="valk-data-label">ROLE</Label>
                    <div className="flex items-center gap-2 mt-1">
                      <Shield className="h-3 w-3 text-slate-500" />
                      <Badge className={getRoleColor(user.role)}>{user.role}</Badge>
                    </div>
                  </div>
                </div>
                {user.division && (
                  <div>
                    <Label className="valk-data-label">DIVISION</Label>
                    <div className="flex items-center gap-2 mt-1">
                      <Building className="h-3 w-3 text-slate-500" />
                      <Link href={`/admin/divisions/${user.division.id}`}>
                        <p className="text-sm text-valk-cyan-soft hover:underline">
                          {user.division.name} ({user.division.code})
                        </p>
                      </Link>
                    </div>
                  </div>
                )}
                {user._count && (
                  <div className="grid grid-cols-3 gap-4 pt-2 border-t border-slate-800">
                    <div>
                      <Label className="valk-data-label">TASKS CREATED</Label>
                      <p className="text-sm text-slate-300 mt-1">{user._count.tasksCreated || 0}</p>
                    </div>
                    <div>
                      <Label className="valk-data-label">TASKS ASSIGNED</Label>
                      <p className="text-sm text-slate-300 mt-1">{user._count.tasksAssigned || 0}</p>
                    </div>
                    <div>
                      <Label className="valk-data-label">AUDIT ENTRIES</Label>
                      <p className="text-sm text-slate-300 mt-1">{user._count.auditLogs || 0}</p>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Tasks */}
            <div className="valk-panel p-4">
              <h2 className="valk-panel-title mb-3">ASSOCIATED TASKS</h2>
              {tasks.length === 0 ? (
                <p className="text-sm text-slate-400">No tasks found</p>
              ) : (
                <ScrollArea className="h-64">
                  <div className="space-y-2">
                    {tasks.map((task: any) => (
                      <Link key={task.id} href={`/tasks?taskId=${task.id}`}>
                        <div className="valk-panel p-2 hover:border-slate-700 transition-colors cursor-pointer">
                          <div className="flex items-center justify-between">
                            <div>
                              <p className="text-sm font-semibold">{task.title}</p>
                              <p className="text-xs text-slate-400">{task.status}</p>
                            </div>
                            <Badge
                              className={
                                task.priority === "CRITICAL"
                                  ? "bg-red-500/20 text-red-400"
                                  : task.priority === "HIGH"
                                  ? "bg-orange-500/20 text-orange-400"
                                  : "bg-slate-500/20 text-slate-400"
                              }
                            >
                              {task.priority}
                            </Badge>
                          </div>
                        </div>
                      </Link>
                    ))}
                  </div>
                </ScrollArea>
              )}
            </div>
          </div>

          {/* Right: Quick Info */}
          <div className="space-y-4">
            <div className="valk-panel p-4">
              <h2 className="valk-panel-title mb-3">QUICK INFO</h2>
              <div className="space-y-2 text-xs">
                <div className="flex items-center gap-2">
                  <Users className="h-3 w-3 text-slate-500" />
                  <span className="valk-data-label">ID:</span>
                  <span className="font-mono text-slate-300">{user.id}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Calendar className="h-3 w-3 text-slate-500" />
                  <span className="valk-data-label">Status:</span>
                  <span className="text-slate-300">{user.status}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}


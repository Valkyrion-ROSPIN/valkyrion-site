"use client";

import { use } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Building, ArrowLeft, Users, Target, Network } from "lucide-react";
import Link from "next/link";
import { Label } from "@/components/ui/label";

interface DivisionDetailPageProps {
  params: Promise<{ id: string }>;
}

export default function DivisionDetailPage({ params }: DivisionDetailPageProps) {
  const { id } = use(params);

  const { data: division, isLoading } = useQuery({
    queryKey: ["division", id],
    queryFn: async () => {
      const response = await fetch(`/api/divisions/${id}`);
      if (!response.ok) throw new Error("Failed to fetch division");
      return response.json();
    },
  });

  if (isLoading) {
    return (
      <div className="h-[calc(100vh-3rem)] w-full bg-valk-bg text-slate-100 flex items-center justify-center">
        <div className="text-slate-400">Loading division...</div>
      </div>
    );
  }

  if (!division) {
    return (
      <div className="h-[calc(100vh-3rem)] w-full bg-valk-bg text-slate-100 flex items-center justify-center">
        <div className="text-center">
          <Building className="h-12 w-12 text-slate-500 mx-auto mb-4" />
          <p className="text-slate-400">Division not found</p>
          <Link href="/admin/divisions">
            <Button variant="ghost" className="mt-4">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Divisions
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
            <Link href="/admin/divisions">
              <Button variant="ghost" size="sm">
                <ArrowLeft className="h-4 w-4" />
              </Button>
            </Link>
            <div>
              <h1 className="text-lg font-semibold tracking-tight">{division.name}</h1>
              <p className="valk-data-label mt-0.5">ORGANIZATIONAL UNIT DETAILS</p>
            </div>
          </div>
          <Badge className="bg-slate-500/20 text-slate-400 border-slate-500/30">
            {division.code}
          </Badge>
        </div>

        <div className="grid grid-cols-3 gap-4">
          {/* Left: Details */}
          <div className="col-span-2 space-y-4">
            {/* Hierarchy */}
            <div className="valk-panel p-4">
              <h2 className="valk-panel-title mb-3">HIERARCHY</h2>
              <div className="space-y-2">
                {division.parent && (
                  <div>
                    <Label className="valk-data-label">PARENT DIVISION</Label>
                    <Link href={`/admin/divisions/${division.parent.id}`}>
                      <div className="flex items-center gap-2 mt-1">
                        <Network className="h-3 w-3 text-slate-500" />
                        <p className="text-sm text-valk-cyan-soft hover:underline">
                          {division.parent.name} ({division.parent.code})
                        </p>
                      </div>
                    </Link>
                  </div>
                )}
                {division.children && division.children.length > 0 && (
                  <div>
                    <Label className="valk-data-label">CHILD DIVISIONS</Label>
                    <div className="space-y-1 mt-1">
                      {division.children.map((child: any) => (
                        <Link key={child.id} href={`/admin/divisions/${child.id}`}>
                          <div className="flex items-center gap-2 text-sm text-valk-cyan-soft hover:underline">
                            <Building className="h-3 w-3" />
                            {child.name} ({child.code})
                          </div>
                        </Link>
                      ))}
                    </div>
                  </div>
                )}
                {!division.parent && (!division.children || division.children.length === 0) && (
                  <p className="text-sm text-slate-400">Root division (no hierarchy)</p>
                )}
              </div>
            </div>

            {/* Personnel */}
            <div className="valk-panel p-4">
              <h2 className="valk-panel-title mb-3">PERSONNEL</h2>
              {division.users && division.users.length > 0 ? (
                <ScrollArea className="h-64">
                  <div className="space-y-2">
                    {division.users.map((user: any) => (
                      <Link key={user.id} href={`/admin/users/${user.id}`}>
                        <div className="valk-panel p-2 hover:border-slate-700 transition-colors cursor-pointer">
                          <div className="flex items-center justify-between">
                            <div>
                              <p className="text-sm font-semibold">{user.name}</p>
                              <p className="text-xs text-slate-400">{user.email}</p>
                            </div>
                            <Badge
                              className={
                                user.role === "ADMIN"
                                  ? "bg-red-500/20 text-red-400"
                                  : user.role === "COMMANDER"
                                  ? "bg-orange-500/20 text-orange-400"
                                  : user.role === "ANALYST"
                                  ? "bg-blue-500/20 text-blue-400"
                                  : "bg-slate-500/20 text-slate-400"
                              }
                            >
                              {user.role}
                            </Badge>
                          </div>
                        </div>
                      </Link>
                    ))}
                  </div>
                </ScrollArea>
              ) : (
                <p className="text-sm text-slate-400">No personnel assigned</p>
              )}
            </div>

            {/* Missions */}
            <div className="valk-panel p-4">
              <h2 className="valk-panel-title mb-3">MISSIONS</h2>
              {division.missions && division.missions.length > 0 ? (
                <ScrollArea className="h-64">
                  <div className="space-y-2">
                    {division.missions.map((mission: any) => (
                      <Link key={mission.id} href={`/missions/${mission.id}`}>
                        <div className="valk-panel p-2 hover:border-slate-700 transition-colors cursor-pointer">
                          <div className="flex items-center justify-between">
                            <div>
                              <p className="text-sm font-semibold">{mission.name}</p>
                              <p className="text-xs text-slate-400">{mission.code}</p>
                            </div>
                            {mission._count && (
                              <div className="flex items-center gap-2 text-xs text-slate-500">
                                <span>{mission._count.alerts || 0} alerts</span>
                                <span>•</span>
                                <span>{mission._count.tasks || 0} tasks</span>
                              </div>
                            )}
                          </div>
                        </div>
                      </Link>
                    ))}
                  </div>
                </ScrollArea>
              ) : (
                <p className="text-sm text-slate-400">No missions assigned</p>
              )}
            </div>
          </div>

          {/* Right: Stats */}
          <div className="space-y-4">
            <div className="valk-panel p-4">
              <h2 className="valk-panel-title mb-3">STATISTICS</h2>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Users className="h-4 w-4 text-slate-500" />
                    <span className="valk-data-label">Personnel</span>
                  </div>
                  <span className="text-sm text-slate-300">
                    {division._count?.users || division.users?.length || 0}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Target className="h-4 w-4 text-slate-500" />
                    <span className="valk-data-label">Missions</span>
                  </div>
                  <span className="text-sm text-slate-300">
                    {division._count?.missions || division.missions?.length || 0}
                  </span>
                </div>
                {division.children && division.children.length > 0 && (
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Network className="h-4 w-4 text-slate-500" />
                      <span className="valk-data-label">Child Divisions</span>
                    </div>
                    <span className="text-sm text-slate-300">{division.children.length}</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}


"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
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
import { ScrollArea } from "@/components/ui/scroll-area";
import { Building, Plus, Edit, Trash2, Shield, Users, Target } from "lucide-react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useToast } from "@/hooks/use-toast";

type Division = {
  id: string;
  name: string;
  code: string;
  parentId?: string | null;
  parent?: { id: string; name: string; code: string } | null;
  children?: Division[];
  _count?: {
    users: number;
    missions: number;
  };
};

export default function DivisionsPage() {
  const { data: session } = useSession();
  const router = useRouter();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [editingDivision, setEditingDivision] = useState<Division | null>(null);

  const { data: divisions = [], isLoading } = useQuery({
    queryKey: ["divisions"],
    queryFn: async () => {
      const response = await fetch("/api/divisions");
      if (!response.ok) throw new Error("Failed to fetch divisions");
      return response.json();
    },
  });

  const createMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await fetch("/api/divisions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "Failed to create division");
      }
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["divisions"] });
      setIsCreateOpen(false);
      toast({ title: "Success", description: "Division created successfully" });
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: any }) => {
      const response = await fetch(`/api/divisions/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "Failed to update division");
      }
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["divisions"] });
      setEditingDivision(null);
      toast({ title: "Success", description: "Division updated successfully" });
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const response = await fetch(`/api/divisions/${id}`, {
        method: "DELETE",
      });
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "Failed to delete division");
      }
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["divisions"] });
      toast({ title: "Success", description: "Division deleted successfully" });
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  const canManage = session?.user?.role === "ADMIN";

  if (!canManage) {
    return (
      <div className="h-[calc(100vh-3rem)] w-full bg-valk-bg text-slate-100 flex items-center justify-center">
        <div className="text-center">
          <Shield className="h-12 w-12 text-slate-500 mx-auto mb-4" />
          <p className="text-slate-400">Access denied. Admin role required.</p>
        </div>
      </div>
    );
  }

  // Build hierarchy tree
  const buildTree = (divisions: Division[]): Division[] => {
    const map = new Map<string, Division>();
    const roots: Division[] = [];

    divisions.forEach((div) => {
      map.set(div.id, { ...div, children: [] });
    });

    divisions.forEach((div) => {
      const node = map.get(div.id)!;
      if (div.parentId && map.has(div.parentId)) {
        const parent = map.get(div.parentId)!;
        if (!parent.children) parent.children = [];
        parent.children.push(node);
      } else {
        roots.push(node);
      }
    });

    return roots;
  };

  const divisionTree = buildTree(divisions);

  return (
    <div className="h-[calc(100vh-3rem)] w-full bg-valk-bg text-slate-100 overflow-auto">
      <div className="p-4 space-y-4">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-lg font-semibold tracking-tight">DIVISIONS</h1>
            <p className="valk-data-label mt-0.5">ORGANIZATIONAL STRUCTURE & HIERARCHY</p>
          </div>
          <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
            <DialogTrigger asChild>
              <Button className="valk-button-primary">
                <Plus className="h-4 w-4 mr-2" />
                CREATE DIVISION
              </Button>
            </DialogTrigger>
            <DialogContent className="valk-panel border-slate-800 bg-slate-950/95">
              <DialogHeader>
                <DialogTitle>CREATE NEW DIVISION</DialogTitle>
                <DialogDescription className="valk-data-label">
                  Add a new organizational division
                </DialogDescription>
              </DialogHeader>
              <DivisionForm
                divisions={divisions}
                onSubmit={(data) => {
                  createMutation.mutate(data);
                }}
                onCancel={() => setIsCreateOpen(false)}
              />
            </DialogContent>
          </Dialog>
        </div>

        {/* Divisions Tree */}
        <div className="valk-panel p-3">
          {isLoading ? (
            <div className="text-center py-8 text-slate-400">Loading divisions...</div>
          ) : divisionTree.length === 0 ? (
            <div className="text-center py-8 text-slate-400">No divisions found</div>
          ) : (
            <ScrollArea className="h-[calc(100vh-15rem)]">
              <DivisionTree
                divisions={divisionTree}
                onEdit={setEditingDivision}
                onDelete={(id) => {
                  if (confirm("Delete this division?")) {
                    deleteMutation.mutate(id);
                  }
                }}
                onView={(id) => router.push(`/admin/divisions/${id}`)}
              />
            </ScrollArea>
          )}
        </div>
      </div>

      {/* Edit Dialog */}
      {editingDivision && (
        <Dialog open={!!editingDivision} onOpenChange={() => setEditingDivision(null)}>
          <DialogContent className="valk-panel border-slate-800 bg-slate-950/95">
            <DialogHeader>
              <DialogTitle>EDIT DIVISION</DialogTitle>
              <DialogDescription className="valk-data-label">
                Update division details
              </DialogDescription>
            </DialogHeader>
            <DivisionForm
              division={editingDivision}
              divisions={divisions.filter((d: Division) => d.id !== editingDivision?.id)}
              onSubmit={(data) => {
                updateMutation.mutate({ id: editingDivision.id, data });
              }}
              onCancel={() => setEditingDivision(null)}
            />
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}

function DivisionTree({
  divisions,
  onEdit,
  onDelete,
  onView,
  level = 0,
}: {
  divisions: Division[];
  onEdit: (div: Division) => void;
  onDelete: (id: string) => void;
  onView: (id: string) => void;
  level?: number;
}) {
  return (
    <div className="space-y-2">
      {divisions.map((division) => (
        <div key={division.id}>
          <div
            className="valk-panel p-3 hover:border-slate-700 transition-colors cursor-pointer"
            style={{ marginLeft: `${level * 1.5}rem` }}
            onClick={() => onView(division.id)}
          >
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <Building className="h-4 w-4 text-valk-cyan-soft" />
                  <h3 className="font-semibold text-sm">{division.name}</h3>
                  <Badge className="bg-slate-500/20 text-slate-400 border-slate-500/30">
                    {division.code}
                  </Badge>
                </div>
                <div className="flex items-center gap-4 text-[10px] text-slate-500">
                  {division._count && (
                    <>
                      <span className="flex items-center gap-1">
                        <Users className="h-3 w-3" />
                        {division._count.users} users
                      </span>
                      <span className="flex items-center gap-1">
                        <Target className="h-3 w-3" />
                        {division._count.missions} missions
                      </span>
                    </>
                  )}
                  {division.parent && (
                    <span>Parent: {division.parent.name}</span>
                  )}
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={(e) => {
                    e.stopPropagation();
                    onEdit(division);
                  }}
                >
                  <Edit className="h-3 w-3" />
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={(e) => {
                    e.stopPropagation();
                    onDelete(division.id);
                  }}
                >
                  <Trash2 className="h-3 w-3 text-red-400" />
                </Button>
              </div>
            </div>
          </div>
          {division.children && division.children.length > 0 && (
            <DivisionTree
              divisions={division.children}
              onEdit={onEdit}
              onDelete={onDelete}
              onView={onView}
              level={level + 1}
            />
          )}
        </div>
      ))}
    </div>
  );
}

function DivisionForm({
  division,
  divisions,
  onSubmit,
  onCancel,
}: {
  division?: Division;
  divisions: Division[];
  onSubmit: (data: any) => void;
  onCancel: () => void;
}) {
  const [formData, setFormData] = useState<{
    name: string;
    code: string;
    parentId: string | null;
  }>({
    name: division?.name || "",
    code: division?.code || "",
    parentId: division?.parentId || null,
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const submitData = {
      ...formData,
      parentId: formData.parentId || null,
    };
    onSubmit(submitData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <Label className="valk-data-label mb-1.5 block">NAME</Label>
        <Input
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          required
          className="bg-slate-900/80 border-slate-800"
        />
      </div>
      <div>
        <Label className="valk-data-label mb-1.5 block">CODE</Label>
        <Input
          value={formData.code}
          onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
          required
          className="bg-slate-900/80 border-slate-800 font-mono"
          placeholder="EAST-CMD"
        />
      </div>
      <div>
        <Label className="valk-data-label mb-1.5 block">PARENT DIVISION (OPTIONAL)</Label>
        <Select
          value={formData.parentId || "none"}
          onValueChange={(value: string) => {
            setFormData({ ...formData, parentId: value === "none" ? null : value });
          }}
        >
          <SelectTrigger className="bg-slate-900/80 border-slate-800">
            <SelectValue placeholder="Select parent division" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="none">None (Root division)</SelectItem>
            {divisions.map((div) => (
              <SelectItem key={div.id} value={div.id}>
                {div.name} ({div.code})
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="flex justify-end gap-2">
        <Button type="button" variant="ghost" onClick={onCancel}>
          CANCEL
        </Button>
        <Button type="submit" className="valk-button-primary">
          {division ? "UPDATE" : "CREATE"}
        </Button>
      </div>
    </form>
  );
}


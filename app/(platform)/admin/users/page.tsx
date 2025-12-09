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
import { Users, Plus, Edit, Trash2, Shield } from "lucide-react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useToast } from "@/hooks/use-toast";

type User = {
  id: string;
  email: string;
  name: string;
  role: string;
  status: string;
  divisionId?: string | null;
  division?: { id: string; name: string; code: string } | null;
};

export default function UsersPage() {
  const { data: session } = useSession();
  const router = useRouter();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);

  const { data: users = [], isLoading } = useQuery({
    queryKey: ["users"],
    queryFn: async () => {
      const response = await fetch("/api/users", {
        credentials: "include",
      });
      if (!response.ok) throw new Error("Failed to fetch users");
      return response.json();
    },
  });

  const { data: divisions = [] } = useQuery({
    queryKey: ["divisions"],
    queryFn: async () => {
      const response = await fetch("/api/divisions", {
        credentials: "include",
      });
      if (!response.ok) throw new Error("Failed to fetch divisions");
      return response.json();
    },
  });

  const createMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await fetch("/api/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include", // Include cookies for authentication
        body: JSON.stringify(data),
      });
      if (!response.ok) {
        const error = await response.json();
        console.error('Create user error:', error);
        throw new Error(error.details || error.error || "Failed to create user");
      }
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["users"] });
      setIsCreateOpen(false);
      toast({ title: "Success", description: "User created successfully" });
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: any }) => {
      const response = await fetch(`/api/users/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(data),
      });
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.details || error.error || "Failed to update user");
      }
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["users"] });
      setEditingUser(null);
      toast({ title: "Success", description: "User updated successfully" });
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const response = await fetch(`/api/users/${id}`, {
        method: "DELETE",
        credentials: "include",
      });
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.details || error.error || "Failed to delete user");
      }
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["users"] });
      toast({ title: "Success", description: "User deactivated successfully" });
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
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

  const canManage = session?.user?.role === "ADMIN" || session?.user?.role === "COMMANDER";

  if (!canManage) {
    return (
      <div className="h-[calc(100vh-3rem)] w-full bg-valk-bg text-slate-100 flex items-center justify-center">
        <div className="text-center">
          <Shield className="h-12 w-12 text-slate-500 mx-auto mb-4" />
          <p className="text-slate-400">Access denied. Admin or Commander role required.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-[calc(100vh-3rem)] w-full bg-valk-bg text-slate-100 overflow-auto">
      <div className="p-4 space-y-4">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-lg font-semibold tracking-tight">PERSONNEL</h1>
            <p className="valk-data-label mt-0.5">USER MANAGEMENT & ACCESS CONTROL</p>
          </div>
          {session?.user?.role === "ADMIN" && (
            <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
              <DialogTrigger asChild>
                <Button className="valk-button-primary">
                  <Plus className="h-4 w-4 mr-2" />
                  CREATE USER
                </Button>
              </DialogTrigger>
              <DialogContent className="valk-panel border-slate-800 bg-slate-950/95">
                <DialogHeader>
                  <DialogTitle>CREATE NEW USER</DialogTitle>
                  <DialogDescription className="valk-data-label">
                    Add a new user to the system
                  </DialogDescription>
                </DialogHeader>
                <UserForm
                  divisions={divisions}
                  onSubmit={(data) => {
                    createMutation.mutate(data);
                  }}
                  onCancel={() => setIsCreateOpen(false)}
                />
              </DialogContent>
            </Dialog>
          )}
        </div>

        {/* Users List */}
        <div className="valk-panel p-3">
          {isLoading ? (
            <div className="text-center py-8 text-slate-400">Loading users...</div>
          ) : users.length === 0 ? (
            <div className="text-center py-8 text-slate-400">No users found</div>
          ) : (
            <ScrollArea className="h-[calc(100vh-15rem)]">
              <div className="space-y-2">
                {users.map((user: User) => (
                  <div
                    key={user.id}
                    className="valk-panel p-3 hover:border-slate-700 transition-colors cursor-pointer"
                    onClick={() => router.push(`/admin/users/${user.id}`)}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <Users className="h-4 w-4 text-valk-cyan-soft" />
                          <h3 className="font-semibold text-sm">{user.name}</h3>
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
                        <p className="text-xs text-slate-400 mb-1">{user.email}</p>
                        {user.division && (
                          <p className="text-[10px] text-slate-500">
                            Division: {user.division.name} ({user.division.code})
                          </p>
                        )}
                      </div>
                      <div className="flex items-center gap-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={(e) => {
                            e.stopPropagation();
                            setEditingUser(user);
                          }}
                        >
                          <Edit className="h-3 w-3" />
                        </Button>
                        {session?.user?.role === "ADMIN" && user.id !== session?.user?.id && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={(e) => {
                              e.stopPropagation();
                              if (confirm("Deactivate this user?")) {
                                deleteMutation.mutate(user.id);
                              }
                            }}
                          >
                            <Trash2 className="h-3 w-3 text-red-400" />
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
      {editingUser && (
        <Dialog open={!!editingUser} onOpenChange={() => setEditingUser(null)}>
          <DialogContent className="valk-panel border-slate-800 bg-slate-950/95">
            <DialogHeader>
              <DialogTitle>EDIT USER</DialogTitle>
              <DialogDescription className="valk-data-label">
                Update user details
              </DialogDescription>
            </DialogHeader>
            <UserForm
              user={editingUser}
              divisions={divisions}
              onSubmit={(data) => {
                updateMutation.mutate({ id: editingUser.id, data });
              }}
              onCancel={() => setEditingUser(null)}
            />
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}

function UserForm({
  user,
  divisions,
  onSubmit,
  onCancel,
}: {
  user?: User;
  divisions: any[];
  onSubmit: (data: any) => void;
  onCancel: () => void;
}) {
  const [formData, setFormData] = useState<{
    email: string;
    password: string;
    name: string;
    role: string;
    divisionId: string | null;
    status: string;
  }>({
    email: user?.email || "",
    password: "",
    name: user?.name || "",
    role: user?.role || "ANALYST",
    divisionId: user?.divisionId || null,
    status: user?.status || "ACTIVE",
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const submitData: any = { ...formData };
    if (user && !submitData.password) {
      delete submitData.password;
    }
    if (!submitData.divisionId) {
      submitData.divisionId = null;
    }
    onSubmit(submitData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <Label className="valk-data-label mb-1.5 block">EMAIL</Label>
        <Input
          type="email"
          value={formData.email}
          onChange={(e) => setFormData({ ...formData, email: e.target.value })}
          required
          className="bg-slate-900/80 border-slate-800"
        />
      </div>
      <div>
        <Label className="valk-data-label mb-1.5 block">
          PASSWORD {user && "(leave blank to keep current)"}
        </Label>
        <Input
          type="password"
          value={formData.password}
          onChange={(e) => setFormData({ ...formData, password: e.target.value })}
          required={!user}
          className="bg-slate-900/80 border-slate-800"
        />
      </div>
      <div>
        <Label className="valk-data-label mb-1.5 block">NAME</Label>
        <Input
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          required
          className="bg-slate-900/80 border-slate-800"
        />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label className="valk-data-label mb-1.5 block">ROLE</Label>
          <Select
            value={formData.role}
            onValueChange={(value) => setFormData({ ...formData, role: value })}
          >
            <SelectTrigger className="bg-slate-900/80 border-slate-800">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ADMIN">Admin</SelectItem>
              <SelectItem value="COMMANDER">Commander</SelectItem>
              <SelectItem value="ANALYST">Analyst</SelectItem>
              <SelectItem value="VIEWER">Viewer</SelectItem>
            </SelectContent>
          </Select>
        </div>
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
              <SelectItem value="ACTIVE">Active</SelectItem>
              <SelectItem value="INACTIVE">Inactive</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
      <div>
        <Label className="valk-data-label mb-1.5 block">DIVISION (OPTIONAL)</Label>
        <Select
          value={formData.divisionId || "none"}
          onValueChange={(value: string) => {
            setFormData({ ...formData, divisionId: value === "none" ? null : value });
          }}
        >
          <SelectTrigger className="bg-slate-900/80 border-slate-800">
            <SelectValue placeholder="Select division" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="none">None</SelectItem>
            {divisions.map((division) => (
              <SelectItem key={division.id} value={division.id}>
                {division.name} ({division.code})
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
          {user ? "UPDATE" : "CREATE"}
        </Button>
      </div>
    </form>
  );
}


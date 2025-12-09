"use client";

import { Entity } from "@/lib/types/entities";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Textarea } from "@/components/ui/textarea";
import {
  Users,
  Building,
  MapPin,
  AlertTriangle,
  BookmarkCheck,
  MessageSquare,
  CheckSquare,
  Plus,
  ExternalLink,
  Star,
} from "lucide-react";
import { cn, getEntityTypeColor, getInitials } from "@/lib/utils";

interface ContextPanelProps {
  entity: Entity;
}

// Mock related entities
const relatedEntities = [
  { id: "ent-1", name: "Jane Doe", type: "person", relevance: 95 },
  { id: "ent-2", name: "Acme Corporation", type: "organization", relevance: 88 },
  { id: "ent-3", name: "Safe House Alpha", type: "location", relevance: 76 },
  { id: "ent-4", name: "Operation Phoenix", type: "event", relevance: 92 },
];

const entityIcons = {
  person: Users,
  organization: Building,
  location: MapPin,
  event: AlertTriangle,
  asset: CheckSquare,
};

// Mock watchlist items
const watchlists = [
  { id: "wl-1", name: "High Priority Targets", color: "bg-status-critical" },
  { id: "wl-2", name: "Active Investigations", color: "bg-status-alert" },
];

// Mock analyst notes
const analystNotes = [
  {
    id: "note-1",
    author: "Agent Anderson",
    timestamp: "2024-11-25T10:30:00Z",
    content: "Subject has increased communication with known associates. Recommend enhanced surveillance.",
  },
  {
    id: "note-2",
    author: "Agent Smith",
    timestamp: "2024-11-24T14:20:00Z",
    content: "Financial transactions show pattern consistent with money laundering operations.",
  },
];

// Mock tasks
const tasks = [
  { id: "task-1", title: "Verify recent travel history", completed: false, priority: "high" },
  { id: "task-2", title: "Interview known associates", completed: true, priority: "medium" },
  { id: "task-3", title: "Analyze communication patterns", completed: false, priority: "high" },
];

export function ContextPanel({ entity: _entity }: ContextPanelProps) {
  return (
    <div className="flex h-full flex-col bg-card/20">
      {/* Header */}
      <div className="border-b border-border px-4 py-3">
        <h3 className="text-sm font-semibold">Context & Intelligence</h3>
      </div>

      {/* Scrollable Content */}
      <ScrollArea className="flex-1">
        <div className="space-y-4 p-4">
          {/* Watchlist Status */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm flex items-center gap-2">
                <BookmarkCheck className="h-4 w-4" />
                Watchlists
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {watchlists.map((watchlist) => (
                <div
                  key={watchlist.id}
                  className="flex items-center gap-2 rounded-md border border-border p-2 hover:bg-accent/10 transition-colors cursor-pointer"
                >
                  <div className={cn("h-2 w-2 rounded-full", watchlist.color)} />
                  <span className="text-xs flex-1">{watchlist.name}</span>
                  <ExternalLink className="h-3 w-3 text-muted-foreground" />
                </div>
              ))}
              <Button variant="outline" size="sm" className="w-full gap-2 mt-2">
                <Plus className="h-3 w-3" />
                Add to Watchlist
              </Button>
            </CardContent>
          </Card>

          <Separator />

          {/* Related Entities */}
          <div>
            <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3 flex items-center gap-2">
              <Star className="h-3 w-3" />
              Related Entities
            </h4>
            <div className="space-y-2">
              {relatedEntities.map((rel) => {
                const Icon = entityIcons[rel.type as keyof typeof entityIcons];
                return (
                  <Card
                    key={rel.id}
                    className="cursor-pointer hover:border-primary/50 transition-all"
                  >
                    <CardContent className="p-3">
                      <div className="flex items-center gap-2">
                        <div
                          className={cn(
                            "flex h-8 w-8 items-center justify-center rounded-full border-2",
                            getEntityTypeColor(rel.type)
                          )}
                        >
                          <Icon className="h-4 w-4" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-medium truncate">{rel.name}</p>
                          <p className="text-2xs text-muted-foreground capitalize">
                            {rel.type}
                          </p>
                        </div>
                        <div className="text-right">
                          <div className="text-xs font-bold mono-numbers">
                            {rel.relevance}%
                          </div>
                          <div className="text-2xs text-muted-foreground">relevance</div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </div>

          <Separator />

          {/* Analyst Notes */}
          <div>
            <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3 flex items-center gap-2">
              <MessageSquare className="h-3 w-3" />
              Analyst Notes
            </h4>
            <div className="space-y-3">
              {analystNotes.map((note) => (
                <Card key={note.id}>
                  <CardContent className="p-3 space-y-2">
                    <div className="flex items-center gap-2">
                      <Avatar className="h-6 w-6">
                        <AvatarImage src={""} alt={note.author} />
                        <AvatarFallback className="text-2xs">
                          {getInitials(note.author)}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1">
                        <p className="text-xs font-medium">{note.author}</p>
                        <p className="text-2xs text-muted-foreground">
                          {new Date(note.timestamp).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                    <p className="text-xs leading-relaxed">{note.content}</p>
                  </CardContent>
                </Card>
              ))}

              {/* Add note */}
              <Card className="border-dashed">
                <CardContent className="p-3">
                  <Textarea
                    placeholder="Add a new analyst note..."
                    className="min-h-[60px] text-xs resize-none"
                  />
                  <Button size="sm" className="w-full mt-2 gap-2">
                    <Plus className="h-3 w-3" />
                    Add Note
                  </Button>
                </CardContent>
              </Card>
            </div>
          </div>

          <Separator />

          {/* Tasks */}
          <div>
            <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3 flex items-center gap-2">
              <CheckSquare className="h-3 w-3" />
              Tasks
            </h4>
            <div className="space-y-2">
              {tasks.map((task) => (
                <div
                  key={task.id}
                  className="flex items-start gap-2 rounded-md border border-border p-2 hover:bg-accent/10 transition-colors"
                >
                  <input
                    type="checkbox"
                    checked={task.completed}
                    className="mt-0.5 rounded"
                    readOnly
                  />
                  <div className="flex-1">
                    <p
                      className={cn(
                        "text-xs",
                        task.completed && "line-through text-muted-foreground"
                      )}
                    >
                      {task.title}
                    </p>
                  </div>
                  <Badge
                    variant="outline"
                    className={cn(
                      "text-2xs h-4",
                      task.priority === "high" && "border-status-critical text-status-critical",
                      task.priority === "medium" && "border-status-alert text-status-alert"
                    )}
                  >
                    {task.priority}
                  </Badge>
                </div>
              ))}

              <Button variant="outline" size="sm" className="w-full gap-2">
                <Plus className="h-3 w-3" />
                Add Task
              </Button>
            </div>
          </div>
        </div>
      </ScrollArea>
    </div>
  );
}
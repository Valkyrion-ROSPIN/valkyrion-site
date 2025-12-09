"use client";

import { Entity, PersonEntity } from "@/lib/types/entities";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card, CardContent } from "@/components/ui/card";
import {
  Users,
  MapPin,
  Calendar,
  Flag,
  Tag,
  Globe,
  Briefcase,
  Hash,
  TrendingUp,
} from "lucide-react";
import { cn, getEntityTypeColor, getInitials } from "@/lib/utils";

interface EntitySummarySidebarProps {
  entity: Entity;
}

export function EntitySummarySidebar({ entity }: EntitySummarySidebarProps) {
  // Type-specific rendering
  const renderPersonDetails = (person: PersonEntity) => (
    <>
      {person.dateOfBirth && (
        <SummaryItem
          icon={Calendar}
          label="Date of Birth"
          value={new Date(person.dateOfBirth).toLocaleDateString()}
        />
      )}
      {person.placeOfBirth && (
        <SummaryItem icon={MapPin} label="Place of Birth" value={person.placeOfBirth} />
      )}
      {person.nationality.length > 0 && (
        <SummaryItem
          icon={Globe}
          label="Nationality"
          value={person.nationality.join(", ")}
        />
      )}
      {person.occupation && (
        <SummaryItem icon={Briefcase} label="Occupation" value={person.occupation} />
      )}
      {person.aliases.length > 0 && (
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
            <Hash className="h-3 w-3" />
            <span>Known Aliases</span>
          </div>
          <div className="flex flex-wrap gap-1">
            {person.aliases.map((alias, idx) => (
              <Badge key={idx} variant="outline" className="text-2xs">
                {alias}
              </Badge>
            ))}
          </div>
        </div>
      )}
    </>
  );

  return (
    <div className="flex h-full flex-col bg-card/20">
      {/* Header */}
      <div className="border-b border-border px-4 py-3">
        <h3 className="text-sm font-semibold">Entity Summary</h3>
      </div>

      {/* Scrollable Content */}
      <ScrollArea className="flex-1">
        <div className="space-y-4 p-4">
          {/* Primary Info Card */}
          <Card className="border-primary/20">
            <CardContent className="p-4">
              <div className="flex flex-col items-center gap-3">
                <Avatar className="h-20 w-20 border-2 border-primary/30">
                  <AvatarImage src={""} alt={entity.name} />
                  <AvatarFallback
                    className={cn("text-2xl", getEntityTypeColor(entity.type))}
                  >
                    {getInitials(entity.name)}
                  </AvatarFallback>
                </Avatar>
                <div className="text-center">
                  <h4 className="font-semibold">{entity.name}</h4>
                  <p className="text-2xs text-muted-foreground mt-0.5">{entity.id}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Confidence Meter */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="text-muted-foreground">Confidence Score</span>
              <span className="font-bold mono-numbers">{entity.confidence}%</span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
              <div
                className={cn(
                  "h-full transition-all",
                  entity.confidence >= 75
                    ? "bg-status-critical"
                    : entity.confidence >= 50
                    ? "bg-status-alert"
                    : "bg-status-active"
                )}
                style={{ width: `${entity.confidence}%` }}
              />
            </div>
          </div>

          <Separator />

          {/* Key Facts */}
          <div className="space-y-3">
            <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              Key Facts
            </h4>

            <SummaryItem
              icon={Flag}
              label="Status"
              value={
                <Badge
                  variant="outline"
                  className={cn(
                    "capitalize",
                    entity.status === "active" && "border-status-active text-status-active"
                  )}
                >
                  {entity.status}
                </Badge>
              }
            />

            <SummaryItem
              icon={TrendingUp}
              label="Classification"
              value={
                <Badge
                  variant="outline"
                  className="font-mono text-2xs bg-classification-topsecret/20"
                >
                  {entity.classification}
                </Badge>
              }
            />

            {/* Type-specific details */}
            {entity.type === "person" && renderPersonDetails(entity as PersonEntity)}

            <SummaryItem
              icon={Calendar}
              label="Created"
              value={new Date(entity.createdAt).toLocaleDateString()}
            />

            <SummaryItem
              icon={Users}
              label="Created By"
              value={entity.createdBy}
            />
          </div>

          {/* Tags */}
          {entity.tags.length > 0 && (
            <>
              <Separator />
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
                  <Tag className="h-3 w-3" />
                  <span>Tags</span>
                </div>
                <div className="flex flex-wrap gap-1">
                  {entity.tags.map((tag, idx) => (
                    <Badge
                      key={idx}
                      variant="secondary"
                      className="text-2xs cursor-pointer hover:bg-accent/20"
                    >
                      {tag}
                    </Badge>
                  ))}
                </div>
              </div>
            </>
          )}

          {/* Quick Stats */}
          <Separator />
          <div className="grid grid-cols-2 gap-2">
            <StatBox label="Relations" value="23" />
            <StatBox label="Events" value="8" />
            <StatBox label="Documents" value="42" />
            <StatBox label="Alerts" value="3" />
          </div>
        </div>
      </ScrollArea>
    </div>
  );
}

interface SummaryItemProps {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: React.ReactNode;
}

function SummaryItem({ icon: Icon, label, value }: SummaryItemProps) {
  return (
    <div className="flex items-start gap-2 text-xs">
      <Icon className="mt-0.5 h-3 w-3 shrink-0 text-muted-foreground" />
      <div className="flex-1 space-y-0.5">
        <p className="text-muted-foreground">{label}</p>
        <p className="font-medium">{value}</p>
      </div>
    </div>
  );
}

interface StatBoxProps {
  label: string;
  value: string;
}

function StatBox({ label, value }: StatBoxProps) {
  return (
    <div className="rounded-md border border-border bg-muted/20 p-2 text-center">
      <p className="text-xl font-bold mono-numbers">{value}</p>
      <p className="text-2xs text-muted-foreground">{label}</p>
    </div>
  );
}
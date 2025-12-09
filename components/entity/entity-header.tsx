"use client";

import { Entity } from "@/lib/types/entities";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Users,
  Building,
  MapPin,
  Calendar,
  Package,
  Shield,
  AlertTriangle,
  Bell,
  Download,
  Share2,
  MoreVertical,
  Edit,
  Trash2,
  Copy,
  Plus,
  Target,
} from "lucide-react";
import { cn, getEntityTypeColor } from "@/lib/utils";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

interface EntityHeaderProps {
  entity: Entity;
}

const entityIcons = {
  person: Users,
  organization: Building,
  location: MapPin,
  event: Calendar,
  asset: Package,
};

const classificationColors = {
  U: "bg-classification-unclassified text-black",
  C: "bg-classification-confidential text-black",
  S: "bg-classification-secret text-black",
  TS: "bg-classification-topsecret text-black",
};

const riskColors = {
  critical: "bg-status-critical/20 text-status-critical border-status-critical",
  high: "bg-destructive/20 text-destructive border-destructive",
  medium: "bg-status-alert/20 text-status-alert border-status-alert",
  low: "bg-status-active/20 text-status-active border-status-active",
  none: "bg-muted/20 text-muted-foreground border-muted-foreground",
};

function getRiskLevel(confidence: number): keyof typeof riskColors {
  if (confidence >= 90) return "critical";
  if (confidence >= 75) return "high";
  if (confidence >= 50) return "medium";
  if (confidence >= 25) return "low";
  return "none";
}

export function EntityHeader({ entity }: EntityHeaderProps) {
  const Icon = entityIcons[entity.type];
  const riskLevel = getRiskLevel(entity.confidence);

  return (
    <TooltipProvider>
      <div className="flex items-center justify-between px-6 py-3">
        {/* Left: Entity Identity */}
        <div className="flex items-center gap-4">
          {/* Entity Avatar/Icon */}
          <Avatar className="h-12 w-12 border-2 border-primary/30">
            <AvatarImage src={""} alt={entity.name} />
            <AvatarFallback className={cn("text-lg", getEntityTypeColor(entity.type))}>
              <Icon className="h-6 w-6" />
            </AvatarFallback>
          </Avatar>

          {/* Entity Name & Metadata */}
          <div className="flex flex-col gap-1">
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-bold tracking-tight">{entity.name}</h1>
              
              {/* Entity Type Badge */}
              <Badge variant="outline" className={cn("capitalize", getEntityTypeColor(entity.type))}>
                <Icon className="mr-1 h-3 w-3" />
                {entity.type}
              </Badge>

              {/* Classification Badge */}
              <Badge className={cn("font-mono text-xs", classificationColors[entity.classification])}>
                {entity.classification}
              </Badge>

              {/* Risk Score */}
              <Tooltip>
                <TooltipTrigger asChild>
                  <Badge variant="outline" className={cn("mono-numbers", riskColors[riskLevel])}>
                    <AlertTriangle className="mr-1 h-3 w-3" />
                    {entity.confidence}%
                  </Badge>
                </TooltipTrigger>
                <TooltipContent>
                  <p className="text-xs">Confidence Score: {entity.confidence}%</p>
                  <p className="text-2xs text-muted-foreground">Risk Level: {riskLevel.toUpperCase()}</p>
                </TooltipContent>
              </Tooltip>

              {/* Status Badge */}
              <Badge
                variant="outline"
                className={cn(
                  "capitalize",
                  entity.status === "active" && "border-status-active text-status-active",
                  entity.status === "inactive" && "border-muted-foreground text-muted-foreground"
                )}
              >
                {entity.status}
              </Badge>
            </div>

            {/* Entity ID & Timestamps */}
            <div className="flex items-center gap-3 text-2xs text-muted-foreground">
              <Tooltip>
                <TooltipTrigger asChild>
                  <code className="rounded bg-muted px-1.5 py-0.5 font-mono cursor-pointer hover:bg-muted/80">
                    {entity.id}
                  </code>
                </TooltipTrigger>
                <TooltipContent>
                  <p>Click to copy Entity ID</p>
                  <kbd className="kbd-shortcut mt-1">⌘⇧C</kbd>
                </TooltipContent>
              </Tooltip>
              <span>•</span>
              <span>Created: {new Date(entity.createdAt).toLocaleDateString()}</span>
              <span>•</span>
              <span>Modified: {new Date(entity.updatedAt).toLocaleDateString()}</span>
              <span>•</span>
              <span>By: {entity.createdBy}</span>
            </div>
          </div>
        </div>

        {/* Right: Action Buttons */}
        <div className="flex items-center gap-2">
          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="outline" size="sm" className="gap-2">
                <Plus className="h-4 w-4" />
                Add to Mission
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              <p>Add entity to mission or operation</p>
              <kbd className="kbd-shortcut mt-1">⌘M</kbd>
            </TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="outline" size="sm" className="gap-2">
                <Bell className="h-4 w-4" />
                Create Alert
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              <p>Set up monitoring alert for this entity</p>
            </TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="outline" size="sm">
                <Share2 className="h-4 w-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              <p>Share entity</p>
            </TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="outline" size="sm">
                <Download className="h-4 w-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              <p>Export as PDF</p>
            </TooltipContent>
          </Tooltip>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm">
                <MoreVertical className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48">
              <DropdownMenuItem>
                <Edit className="mr-2 h-4 w-4" />
                <span>Edit Entity</span>
                <kbd className="ml-auto kbd-shortcut">⌘E</kbd>
              </DropdownMenuItem>
              <DropdownMenuItem>
                <Copy className="mr-2 h-4 w-4" />
                <span>Duplicate</span>
              </DropdownMenuItem>
              <DropdownMenuItem>
                <Target className="mr-2 h-4 w-4" />
                <span>Set as Target</span>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem>
                <Shield className="mr-2 h-4 w-4" />
                <span>Change Classification</span>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem className="text-destructive focus:text-destructive">
                <Trash2 className="mr-2 h-4 w-4" />
                <span>Delete Entity</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </TooltipProvider>
  );
}
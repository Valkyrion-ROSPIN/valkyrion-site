"use client";

import { use } from "react";
import { EntityHeader } from "@/components/entity/entity-header";
import { EntitySummarySidebar } from "@/components/entity/entity-summary-sidebar";
import { EntityTabs } from "@/components/entity/entity-tabs";
import { ContextPanel } from "@/components/entity/context-panel";
import { useEntity } from "@/hooks/use-entity";
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "@/components/ui/resizable";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { AlertTriangle } from "lucide-react";
import { useEffect } from "react";

interface EntityPageProps {
  params: Promise<{
    entityId: string;
  }>;
}

export default function EntityPage({ params }: EntityPageProps) {
  const { entityId } = use(params);
  const { data: entity, isLoading, error } = useEntity(entityId);

  // Register keyboard shortcuts for entity page
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Ctrl+E to edit
      if ((e.ctrlKey || e.metaKey) && e.key === "e") {
        e.preventDefault();
        console.log("Edit mode triggered");
      }
      // Ctrl+M to add to mission
      if ((e.ctrlKey || e.metaKey) && e.key === "m") {
        e.preventDefault();
        console.log("Add to mission triggered");
      }
      // Ctrl+Shift+C to copy entity ID
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key === "c") {
        e.preventDefault();
        navigator.clipboard.writeText(entityId);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [entityId]);

  if (isLoading) {
    return (
      <div className="h-full w-full p-6 space-y-4">
        <Skeleton className="h-16 w-full" />
        <div className="flex gap-4 h-[calc(100vh-12rem)]">
          <Skeleton className="w-64 h-full" />
          <Skeleton className="flex-1 h-full" />
          <Skeleton className="w-80 h-full" />
        </div>
      </div>
    );
  }

  if (error || !entity) {
    return (
      <div className="h-full w-full flex items-center justify-center p-6">
        <Alert variant="destructive" className="max-w-lg">
          <AlertTriangle className="h-4 w-4" />
          <AlertTitle>Entity Not Found</AlertTitle>
          <AlertDescription>
            Entity {entityId} could not be loaded. It may have been deleted or you
            may not have sufficient clearance to view it.
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  return (
    <div className="flex h-full w-full flex-col bg-background">
      {/* Classification Banner & Entity Header */}
      <div className="border-b border-border bg-card/30 backdrop-blur-sm">
        <EntityHeader entity={entity} />
      </div>

      {/* Main Content Area with Resizable Panels */}
      <div className="flex-1 overflow-hidden">
        <ResizablePanelGroup direction="horizontal" className="h-full">
          {/* Left: Entity Summary Sidebar */}
          <ResizablePanel
            defaultSize={20}
            minSize={15}
            maxSize={25}
            className="border-r border-border"
          >
            <EntitySummarySidebar entity={entity} />
          </ResizablePanel>

          <ResizableHandle withHandle />

          {/* Center: Main Workspace with Tabs */}
          <ResizablePanel defaultSize={55} minSize={40}>
            <EntityTabs entity={entity} />
          </ResizablePanel>

          <ResizableHandle withHandle />

          {/* Right: Context Panel */}
          <ResizablePanel defaultSize={25} minSize={20} maxSize={35}>
            <ContextPanel entity={entity} />
          </ResizablePanel>
        </ResizablePanelGroup>
      </div>
    </div>
  );
}
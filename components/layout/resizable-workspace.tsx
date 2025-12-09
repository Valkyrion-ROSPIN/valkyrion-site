"use client";

import { useState } from "react";
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "@/components/ui/resizable";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  X,
  Plus,
  Maximize2,
  MoreHorizontal,
  Layout,
  PanelLeftClose,
  PanelRightClose,
} from "lucide-react";
import { cn } from "@/lib/utils";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface WorkspacePanel {
  id: string;
  title: string;
  type: "entity" | "map" | "graph" | "timeline" | "properties" | "activity";
  content?: React.ReactNode;
  closable?: boolean;
}

interface ResizableWorkspaceProps {
  children?: React.ReactNode;
  className?: string;
}

export function ResizableWorkspace({ children, className }: ResizableWorkspaceProps) {
  const [panels, setPanels] = useState<WorkspacePanel[]>([
    {
      id: "main",
      title: "Main Workspace",
      type: "entity",
      closable: false,
    },
    {
      id: "properties",
      title: "Properties",
      type: "properties",
      closable: true,
    },
  ]);

  const [activePanel, setActivePanel] = useState("main");
  const [showRightPanel, setShowRightPanel] = useState(true);

  const handleClosePanel = (id: string) => {
    setPanels(panels.filter((p) => p.id !== id));
  };

  const handleAddPanel = (type: WorkspacePanel["type"]) => {
    // Use a counter-based ID to avoid hydration issues with Date.now()
    const counter = Math.random().toString(36).substring(2, 9);
    const newPanel: WorkspacePanel = {
      id: `${type}-${counter}`,
      title: type.charAt(0).toUpperCase() + type.slice(1),
      type,
      closable: true,
    };
    setPanels([...panels, newPanel]);
    setActivePanel(newPanel.id);
  };

  return (
    <div className={cn("h-full w-full bg-background", className)}>
      <ResizablePanelGroup direction="horizontal" className="h-full">
        {/* Main Content Area */}
        <ResizablePanel defaultSize={showRightPanel ? 70 : 100} minSize={30}>
          <div className="flex h-full flex-col">
            {/* Workspace Tabs */}
            <div className="flex items-center justify-between border-b border-border bg-card/30 px-2">
              <Tabs value={activePanel} onValueChange={setActivePanel} className="flex-1">
                <TabsList className="h-10 bg-transparent">
                  {panels.map((panel) => (
                    <TabsTrigger
                      key={panel.id}
                      value={panel.id}
                      className="group relative data-[state=active]:bg-background"
                    >
                      <span className="text-xs">{panel.title}</span>
                      {panel.closable && (
                        <span
                        className="ml-2 flex h-4 w-4 items-center justify-center rounded opacity-0 group-hover:opacity-100 transition-opacity hover:bg-muted"
                        onClick={(e) => {
                          e.stopPropagation();        // să nu schimbe tab-ul
                          handleClosePanel(panel.id); // închide tab-ul
                        }}
                      >
                        <X className="h-3 w-3" />
                      </span>
                      )}
                    </TabsTrigger>
                  ))}
                </TabsList>
              </Tabs>

              {/* Workspace Controls */}
              <div className="flex items-center gap-1">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon" className="h-8 w-8">
                      <Plus className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem onClick={() => handleAddPanel("map")}>
                      Add Map View
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => handleAddPanel("graph")}>
                      Add Graph View
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => handleAddPanel("timeline")}>
                      Add Timeline
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => handleAddPanel("activity")}>
                      Add Activity Feed
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>

                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8"
                  onClick={() => setShowRightPanel(!showRightPanel)}
                >
                  {showRightPanel ? (
                    <PanelRightClose className="h-4 w-4" />
                  ) : (
                    <PanelLeftClose className="h-4 w-4" />
                  )}
                </Button>

                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon" className="h-8 w-8">
                      <MoreHorizontal className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem>
                      <Layout className="mr-2 h-4 w-4" />
                      Save Layout
                    </DropdownMenuItem>
                    <DropdownMenuItem>
                      <Maximize2 className="mr-2 h-4 w-4" />
                      Maximize
                    </DropdownMenuItem>
                    <DropdownMenuItem>Reset Layout</DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </div>

            {/* Panel Content */}
            <div className="flex-1 overflow-hidden">
              <Tabs value={activePanel} className="h-full">
                {panels.map((panel) => (
                  <TabsContent
                    key={panel.id}
                    value={panel.id}
                    className="h-full m-0 data-[state=active]:flex data-[state=active]:flex-col"
                  >
                    {panel.content || (
                      <div className="flex-1 p-4 overflow-auto">
                        {children || (
                          <Card>
                            <CardHeader>
                              <CardTitle className="flex items-center justify-between">
                                {panel.title}
                                <Badge variant="outline">{panel.type}</Badge>
                              </CardTitle>
                            </CardHeader>
                            <CardContent>
                              <p className="text-sm text-muted-foreground">
                                Content for {panel.title} panel will be rendered here.
                              </p>
                            </CardContent>
                          </Card>
                        )}
                      </div>
                    )}
                  </TabsContent>
                ))}
              </Tabs>
            </div>
          </div>
        </ResizablePanel>

        {/* Right Side Panel (Properties/Details) */}
        {showRightPanel && (
          <>
            <ResizableHandle withHandle />
            <ResizablePanel defaultSize={30} minSize={20} maxSize={50}>
              <div className="flex h-full flex-col border-l border-border bg-card/20">
                <div className="flex items-center justify-between border-b border-border px-4 py-2">
                  <h3 className="text-sm font-semibold">Details Panel</h3>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-6 w-6"
                    onClick={() => setShowRightPanel(false)}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
                <div className="flex-1 overflow-auto p-4">
                  <Card className="border-0 shadow-none">
                    <CardContent className="p-4 space-y-4">
                      <div>
                        <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
                          Quick Info
                        </h4>
                        <div className="space-y-2 text-sm">
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">Status:</span>
                            <Badge className="bg-status-active/20 text-status-active">
                              Active
                            </Badge>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">Created:</span>
                            <span className="font-mono text-xs">2024-11-25</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">Modified:</span>
                            <span className="font-mono text-xs">2 hours ago</span>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </div>
            </ResizablePanel>
          </>
        )}
      </ResizablePanelGroup>
    </div>
  );
}

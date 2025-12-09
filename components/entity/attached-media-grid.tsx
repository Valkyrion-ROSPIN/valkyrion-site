"use client";

import { useState } from "react";
import { Entity } from "@/lib/types/entities";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  FileText,
  Image as ImageIcon,
  Video,
  File,
  Download,
  Eye,
  Upload,
  Search,
  Grid3x3,
  List,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface EntityMediaGridProps {
  entity: Entity;
}

interface MediaFile {
  id: string;
  name: string;
  type: "image" | "video" | "document" | "pdf" | "other";
  size: number;
  uploadedAt: string;
  uploadedBy: string;
  classification: string;
  thumbnail?: string;
}

const mockMedia: MediaFile[] = [
  {
    id: "med-1",
    name: "surveillance_photo_001.jpg",
    type: "image",
    size: 2456789,
    uploadedAt: "2024-11-25T10:30:00Z",
    uploadedBy: "Agent Smith",
    classification: "S",
  },
  {
    id: "med-2",
    name: "financial_records_2024.pdf",
    type: "pdf",
    size: 8945632,
    uploadedAt: "2024-11-24T14:20:00Z",
    uploadedBy: "Agent Johnson",
    classification: "TS",
  },
  {
    id: "med-3",
    name: "intercept_recording.mp4",
    type: "video",
    size: 45678912,
    uploadedAt: "2024-11-23T08:15:00Z",
    uploadedBy: "System",
    classification: "TS",
  },
  {
    id: "med-4",
    name: "background_check.pdf",
    type: "pdf",
    size: 1234567,
    uploadedAt: "2024-11-22T16:45:00Z",
    uploadedBy: "Agent Williams",
    classification: "C",
  },
  {
    id: "med-5",
    name: "location_photo_002.jpg",
    type: "image",
    size: 3456789,
    uploadedAt: "2024-11-20T11:30:00Z",
    uploadedBy: "Agent Davis",
    classification: "S",
  },
  {
    id: "med-6",
    name: "communication_transcript.txt",
    type: "document",
    size: 234567,
    uploadedAt: "2024-11-18T09:20:00Z",
    uploadedBy: "System",
    classification: "TS",
  },
];

const fileTypeIcons = {
  image: ImageIcon,
  video: Video,
  document: FileText,
  pdf: FileText,
  other: File,
};

const fileTypeColors = {
  image: "text-blue-400",
  video: "text-purple-400",
  document: "text-green-400",
  pdf: "text-red-400",
  other: "text-muted-foreground",
};

function formatFileSize(bytes: number): string {
  if (bytes === 0) return "0 B";
  const k = 1024;
  const sizes = ["B", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(2))} ${sizes[i]}`;
}

export function AttachedMediaGrid({ entity: _entity }: EntityMediaGridProps) {
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [searchQuery, setSearchQuery] = useState("");

  const filteredMedia = mockMedia.filter((file) =>
    file.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="flex h-full flex-col">
      {/* Media Controls */}
      <div className="flex items-center justify-between border-b border-border bg-card/20 px-4 py-2">
        <div className="flex items-center gap-2 flex-1">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search files..."
              className="pl-8 h-9"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <Badge variant="secondary" className="text-xs">
            {filteredMedia.length} files
          </Badge>
        </div>

        <div className="flex items-center gap-1">
          <Button
            variant={viewMode === "grid" ? "default" : "ghost"}
            size="icon"
            className="h-8 w-8"
            onClick={() => setViewMode("grid")}
          >
            <Grid3x3 className="h-4 w-4" />
          </Button>
          <Button
            variant={viewMode === "list" ? "default" : "ghost"}
            size="icon"
            className="h-8 w-8"
            onClick={() => setViewMode("list")}
          >
            <List className="h-4 w-4" />
          </Button>
          <Button variant="outline" size="sm" className="ml-2 gap-2 h-8">
            <Upload className="h-4 w-4" />
            Upload
          </Button>
        </div>
      </div>

      {/* Media Grid/List */}
      <ScrollArea className="flex-1">
        <div className="p-4">
          {viewMode === "grid" ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {filteredMedia.map((file) => {
                const Icon = fileTypeIcons[file.type];
                return (
                  <Card
                    key={file.id}
                    className="group cursor-pointer hover:border-primary/50 transition-all"
                  >
                    <CardContent className="p-4">
                      <div className="space-y-3">
                        {/* File preview/icon */}
                        <div className="aspect-square rounded-md bg-muted/30 flex items-center justify-center border border-border">
                          <Icon className={cn("h-12 w-12", fileTypeColors[file.type])} />
                        </div>

                        {/* File details */}
                        <div className="space-y-1">
                          <p className="text-xs font-medium truncate" title={file.name}>
                            {file.name}
                          </p>
                          <div className="flex items-center justify-between text-2xs text-muted-foreground">
                            <span className="mono-numbers">{formatFileSize(file.size)}</span>
                            <Badge variant="outline" className="text-2xs h-4">
                              {file.classification}
                            </Badge>
                          </div>
                        </div>

                        {/* Action buttons (shown on hover) */}
                        <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          <Button variant="outline" size="icon" className="h-7 w-7">
                            <Eye className="h-3.5 w-3.5" />
                          </Button>
                          <Button variant="outline" size="icon" className="h-7 w-7">
                            <Download className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          ) : (
            <div className="space-y-2">
              {filteredMedia.map((file) => {
                const Icon = fileTypeIcons[file.type];
                return (
                  <Card
                    key={file.id}
                    className="group cursor-pointer hover:border-primary/50 transition-all"
                  >
                    <CardContent className="p-3">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded border border-border bg-muted/30">
                          <Icon className={cn("h-5 w-5", fileTypeColors[file.type])} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium truncate">{file.name}</p>
                          <div className="flex items-center gap-3 text-2xs text-muted-foreground">
                            <span className="mono-numbers">{formatFileSize(file.size)}</span>
                            <span>•</span>
                            <span>{new Date(file.uploadedAt).toLocaleDateString()}</span>
                            <span>•</span>
                            <span>{file.uploadedBy}</span>
                          </div>
                        </div>
                        <Badge variant="outline" className="text-2xs">
                          {file.classification}
                        </Badge>
                        <div className="flex gap-1">
                          <Button variant="ghost" size="icon" className="h-8 w-8">
                            <Eye className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="icon" className="h-8 w-8">
                            <Download className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      </ScrollArea>
    </div>
  );
}
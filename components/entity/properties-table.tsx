"use client";

import { useState } from "react";
import { Entity, PersonEntity } from "@/lib/types/entities";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Edit2, Check, X, ExternalLink } from "lucide-react";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

interface Property {
  key: string;
  label: string;
  value: string | string[] | null | undefined;
  editable: boolean;
  type?: "text" | "date" | "array" | "link";
}

interface PropertiesTableProps {
  entity: Entity;
}

export function PropertiesTable({ entity }: PropertiesTableProps) {
  const [editingKey, setEditingKey] = useState<string | null>(null);
  const [editValue, setEditValue] = useState<string>("");

  // Build properties list based on entity type
  const getProperties = (): Property[] => {
    const baseProperties: Property[] = [
      { key: "name", label: "Name", value: entity.name, editable: true, type: "text" },
      { key: "type", label: "Type", value: entity.type, editable: false, type: "text" },
      { key: "status", label: "Status", value: entity.status, editable: true, type: "text" },
      {
        key: "classification",
        label: "Classification",
        value: entity.classification,
        editable: true,
        type: "text",
      },
      {
        key: "confidence",
        label: "Confidence Score",
        value: `${entity.confidence}%`,
        editable: true,
        type: "text",
      },
    ];

    // Add type-specific properties
    if (entity.type === "person") {
      const person = entity as PersonEntity;
      baseProperties.push(
        {
          key: "dateOfBirth",
          label: "Date of Birth",
          value: person.dateOfBirth,
          editable: true,
          type: "date",
        },
        {
          key: "placeOfBirth",
          label: "Place of Birth",
          value: person.placeOfBirth,
          editable: true,
          type: "text",
        },
        {
          key: "nationality",
          label: "Nationality",
          value: person.nationality,
          editable: true,
          type: "array",
        },
        {
          key: "occupation",
          label: "Occupation",
          value: person.occupation,
          editable: true,
          type: "text",
        },
        {
          key: "aliases",
          label: "Known Aliases",
          value: person.aliases,
          editable: true,
          type: "array",
        }
      );
    }

    baseProperties.push({
      key: "tags",
      label: "Tags",
      value: entity.tags,
      editable: true,
      type: "array",
    });

    return baseProperties;
  };

  const properties = getProperties();

  const handleEdit = (key: string, currentValue: string | string[] | null | undefined) => {
    setEditingKey(key);
    setEditValue(
      Array.isArray(currentValue)
        ? currentValue.join(", ")
        : currentValue?.toString() || ""
    );
  };

  const handleSave = (key: string) => {
    console.log(`Saving ${key}:`, editValue);
    // Here you would call your mutation to update the entity
    setEditingKey(null);
  };

  const handleCancel = () => {
    setEditingKey(null);
    setEditValue("");
  };

  const renderValue = (property: Property) => {
    const isEditing = editingKey === property.key;

    if (isEditing) {
      return (
        <div className="flex items-center gap-2">
          <Input
            value={editValue}
            onChange={(e) => setEditValue(e.target.value)}
            className="h-8 flex-1"
            autoFocus
            onKeyDown={(e) => {
              if (e.key === "Enter") handleSave(property.key);
              if (e.key === "Escape") handleCancel();
            }}
          />
          <Button
            size="icon"
            variant="ghost"
            className="h-8 w-8"
            onClick={() => handleSave(property.key)}
          >
            <Check className="h-4 w-4 text-status-active" />
          </Button>
          <Button
            size="icon"
            variant="ghost"
            className="h-8 w-8"
            onClick={handleCancel}
          >
            <X className="h-4 w-4 text-destructive" />
          </Button>
        </div>
      );
    }

    // Array values (tags, aliases, etc.)
    if (Array.isArray(property.value)) {
      if (property.value.length === 0) {
        return <span className="text-muted-foreground italic">None</span>;
      }
      return (
        <div className="flex flex-wrap gap-1">
          {property.value.map((item, idx) => (
            <Badge key={idx} variant="secondary" className="text-xs">
              {item}
            </Badge>
          ))}
        </div>
      );
    }

    // Link values
    if (property.type === "link" && property.value) {
      return (
        <a
          href={property.value}
          className="flex items-center gap-1 text-primary hover:underline"
          target="_blank"
          rel="noopener noreferrer"
        >
          {property.value}
          <ExternalLink className="h-3 w-3" />
        </a>
      );
    }

    // Regular text values
    if (!property.value) {
      return <span className="text-muted-foreground italic">Not set</span>;
    }

    return <span className="text-sm">{property.value}</span>;
  };

  return (
    <TooltipProvider>
      <div className="rounded-md border border-border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[200px]">Property</TableHead>
              <TableHead>Value</TableHead>
              <TableHead className="w-[80px] text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {properties.map((property) => (
              <TableRow key={property.key}>
                <TableCell className="font-medium text-muted-foreground">
                  {property.label}
                </TableCell>
                <TableCell>{renderValue(property)}</TableCell>
                <TableCell className="text-right">
                  {property.editable && editingKey !== property.key && (
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button
                          size="icon"
                          variant="ghost"
                          className="h-8 w-8"
                          onClick={() => handleEdit(property.key, property.value)}
                        >
                          <Edit2 className="h-3.5 w-3.5" />
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent>
                        <p>Edit property</p>
                        <kbd className="kbd-shortcut mt-1">Double-click</kbd>
                      </TooltipContent>
                    </Tooltip>
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </TooltipProvider>
  );
}
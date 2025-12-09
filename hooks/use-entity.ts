import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import type { Entity } from "@/lib/types/entities";
import {
  getEntityById,
  getEntityRelationships,
  getEntityTimeline,
  getEntityAuditLog,
  updateEntity,
} from "@/lib/api-client";

// ============================================================================
// Entity Queries
// ============================================================================

/**
 * Fetch single entity by ID
 */
export function useEntity(entityId: string) {
  return useQuery({
    queryKey: ["entity", entityId],
    queryFn: () => getEntityById(entityId),
    staleTime: 5 * 60 * 1000,
  });
}

/**
 * Fetch entity relationships/connections
 */
export function useEntityRelationships(entityId: string) {
  return useQuery({
    queryKey: ["entity-relationships", entityId],
    queryFn: () => getEntityRelationships(entityId),
    staleTime: 2 * 60 * 1000,
  });
}

/**
 * Fetch entity timeline/activity history
 */
export function useEntityTimeline(entityId: string) {
  return useQuery({
    queryKey: ["entity-timeline", entityId],
    queryFn: () => getEntityTimeline(entityId),
    staleTime: 1 * 60 * 1000,
  });
}

/**
 * Fetch entity audit log
 */
export function useEntityAuditLog(entityId: string) {
  return useQuery({
    queryKey: ["entity-audit-log", entityId],
    queryFn: () => getEntityAuditLog(entityId),
    staleTime: 5 * 60 * 1000,
  });
}

// ============================================================================
// Entity Mutations
// ============================================================================

/**
 * Update entity properties
 */
export function useUpdateEntity() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ entityId, updates }: { entityId: string; updates: Partial<Entity> }) => {
      return updateEntity(entityId, updates);
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["entity", variables.entityId] });
      queryClient.invalidateQueries({ queryKey: ["entity-audit-log", variables.entityId] });
    },
  });
}
